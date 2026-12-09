<?php
// contact.php - Property enquiry and landlord registration handler with reCAPTCHA v2

error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Configuration: fill in before uploading.
define('RECAPTCHA_SECRET_KEY', '6Lf6BT8uAAAAAIzEfohbXzMhj3VX4QOnLGyzrVTE');
define('RECIPIENT_EMAIL', 'contact@reemislandapartments.com');
define('SITE_DOMAIN', 'reemislandapartments.com'); // without https://, e.g. example.com
define('SITE_NAME', 'Reem Island Apartments');
define('SITE_AREA', 'Reem Island, Abu Dhabi');

function respond(int $status, bool $success, string $message, array $errors = []): void
{
    http_response_code($status);
    $body = ['success' => $success, 'message' => $message];
    if ($errors) {
        $body['errors'] = $errors;
    }
    echo json_encode($body);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'Method not allowed');
}

if (strpos(RECAPTCHA_SECRET_KEY . RECIPIENT_EMAIL . SITE_DOMAIN, 'YOUR_') !== false) {
    error_log('contact.php: fill in the configuration at the top of the file');
    respond(500, false, "We couldn't send your request just now. Please try again later.");
}

$raw = file_get_contents('php://input', false, null, 0, 20001);
$data = strlen($raw) > 20000 ? null : json_decode($raw, true);
if (!is_array($data)) {
    respond(400, false, "We couldn't read that request.");
}

// One line of text, without control characters, cut to a maximum length.
function field(array $data, string $key, int $max): string
{
    $value = isset($data[$key]) && is_string($data[$key]) ? $data[$key] : '';
    $value = trim((string) preg_replace('/[\p{Cc}\p{Zl}\p{Zp}]+/u', ' ', $value));
    return preg_match('/^.{0,' . $max . '}/u', $value, $match) ? $match[0] : '';
}

// Several lines of text: line breaks are kept, other control characters removed, cut to a maximum length.
function textBlock(array $data, string $key, int $max): string
{
    $value = isset($data[$key]) && is_string($data[$key]) ? $data[$key] : '';
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $value = trim((string) preg_replace('/[^\P{Cc}\n]+/u', ' ', $value));
    return preg_match('/^.{0,' . $max . '}/su', $value, $match) ? $match[0] : '';
}

$category = field($data, 'category', 20);
$intent = field($data, 'intent', 10);
$unit = field($data, 'unit', 60);
$budget = field($data, 'budget', 60);
$building = field($data, 'building', 100);
$buildingKind = field($data, 'buildingKind', 20) === 'Project' ? 'Project' : 'Building';
$country = field($data, 'country', 2);
$message = textBlock($data, 'message', 1001);
$name = field($data, 'name', 101);
$phone = field($data, 'phone', 40);
$email = field($data, 'email', 255);
$source = field($data, 'sourcePage', 500);
$recaptchaToken = field($data, 'recaptchaToken', 8000);

// Landlord registrations (from /landlords/) send formType "landlord" and these extra fields.
$formType = field($data, 'formType', 20) === 'landlord' ? 'landlord' : 'enquiry';
$listing = field($data, 'listing', 10);
$size = field($data, 'size', 10);
$price = field($data, 'price', 61);
$occupancy = field($data, 'occupancy', 30);
$furnishing = field($data, 'furnishing', 30);
$relationship = field($data, 'relationship', 40);

if ($formType === 'landlord') {
    // The same lists as src/lib/enquiry.ts.
    if (
        ($category !== 'residential' && $category !== 'commercial')
        || ($listing !== 'rent' && $listing !== 'sell')
        || $unit === ''
        || $building === ''
        || ($size !== '' && !preg_match('/^\d{2,6}$/', $size))
        || preg_match('/^.{61}/u', $price)
        || !in_array($occupancy, ['Vacant', 'Tenanted', 'Owner-occupied'], true)
        || ($furnishing !== '' && !in_array($furnishing, ['Unfurnished', 'Furnished', 'Partly furnished'], true))
        || !in_array($relationship, ['Owner', 'Authorised representative'], true)
    ) {
        respond(422, false, 'Check your property details and try again.');
    }
} elseif (($category !== 'residential' && $category !== 'commercial') || ($intent !== 'rent' && $intent !== 'buy') || $unit === '' || $budget === '') {
    respond(422, false, 'Check your property preferences and try again.');
}

// Validate contact details: a name, and a phone number or an email address.
$errors = [];
if ($name === '') {
    $errors['name'] = 'Enter your name.';
} elseif (preg_match('/^.{101}/u', $name)) {
    $errors['name'] = 'Use 100 characters or fewer.';
}
if ($phone === '' && $email === '') {
    $errors['phone'] = 'Enter a phone number or an email address so an agent can reply.';
}
$digits = strlen((string) preg_replace('/\D/', '', $phone));
if ($phone !== '' && (!preg_match('/^\+?[\d\s().-]+$/', $phone) || $digits < 7 || $digits > 15)) {
    $errors['phone'] = 'Enter a valid phone number, such as 50 123 4567.';
}
if (preg_match('/^.{1001}/su', $message)) {
    $errors['message'] = 'Use 1000 characters or fewer.';
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address, such as name@example.com.';
}
if ($errors) {
    respond(422, false, 'Check your contact details and try again.', $errors);
}

// Verify reCAPTCHA. Each token works once, so a repeated request is refused.
if ($recaptchaToken === '') {
    respond(400, false, 'Please complete the reCAPTCHA verification.');
}
$recaptchaContext = stream_context_create([
    'http' => [
        'header' => "Content-type: application/x-www-form-urlencoded\r\n",
        'method' => 'POST',
        'content' => http_build_query([
            'secret' => RECAPTCHA_SECRET_KEY,
            'response' => $recaptchaToken,
            'remoteip' => $_SERVER['REMOTE_ADDR'],
        ]),
        'timeout' => 10,
    ],
]);
$recaptchaResult = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $recaptchaContext);
if ($recaptchaResult === false) {
    error_log('contact.php: could not reach the reCAPTCHA service');
    respond(502, false, 'Failed to verify reCAPTCHA. Please try again.');
}
$recaptcha = json_decode($recaptchaResult, true);
if (!is_array($recaptcha) || ($recaptcha['success'] ?? false) !== true) {
    respond(400, false, 'reCAPTCHA verification failed. Please try again.');
}

// Prepare email
$intentLabel = $intent === 'rent' ? 'Rent' : 'Buy';
$categoryLabel = $category === 'residential' ? 'Residential' : 'Commercial';
$path = parse_url($source, PHP_URL_PATH);
$query = parse_url($source, PHP_URL_QUERY);
$sourcePage = 'https://' . SITE_DOMAIN . (is_string($path) ? $path : '/') . (is_string($query) ? '?' . $query : '');

$contactRows = [
    'Name' => $name,
    'Mobile / WhatsApp' => $phone !== '' ? $phone . (preg_match('/^[A-Z]{2}$/', $country) ? ' (' . $country . ')' : '') : 'Not given',
    'Email' => $email !== '' ? $email : 'Not given',
    'Additional information' => $message !== '' ? $message : 'None',
    'Source page' => $sourcePage,
    'Received' => gmdate('j F Y, H:i') . ' UTC',
];

if ($formType === 'landlord') {
    $rows = [
        'Owner wants to' => $listing === 'rent' ? 'Rent out' : 'Sell',
        'Residential / Commercial' => $categoryLabel,
        'Area' => SITE_AREA,
        'Building' => $building,
        $category === 'residential' ? 'Bedrooms' : 'Property type' => $unit,
        'Size' => $size !== '' ? number_format((int) $size) . ' sq ft' : 'Not given',
        'Current status' => $occupancy,
    ];
    if ($furnishing !== '') {
        $rows['Furnishing'] = $furnishing;
    }
    $rows[$listing === 'rent' ? 'Expected annual rent (AED)' : 'Expected sale price (AED)'] = $price !== '' ? $price : 'Not given';
    $rows['Contact is the'] = $relationship;
    $rows = array_merge($rows, $contactRows);
    $emailTitle = 'New landlord registration';
    $formName = 'landlord registration form';
    $subject = 'Landlord: ' . ($listing === 'rent' ? 'rent out' : 'sell') . ', ' . strtolower($categoryLabel) . ', ' . $building . ' (' . SITE_AREA . ')';
} else {
    $rows = array_merge([
        'Residential / Commercial' => $categoryLabel,
        'Rent / Buy' => $intentLabel,
        'Area' => SITE_AREA,
        $buildingKind => $building !== '' ? $building : 'No preference',
        $category === 'residential' ? 'Bedrooms' : 'Property type' => $unit,
        $intent === 'rent' ? 'Annual rent (AED)' : 'Purchase budget (AED)' => $budget,
    ], $contactRows);
    $emailTitle = 'New property enquiry';
    $formName = 'enquiry form';
    $subject = $categoryLabel . ' ' . strtolower($intentLabel) . ' enquiry: ' . SITE_AREA . ($building !== '' ? ', ' . $building : '');
}

$rowsHtml = '';
foreach ($rows as $label => $value) {
    $rowsHtml .= "<tr>\r\n"
        . '<td style="padding:12px 0;border-bottom:1px solid #e3e8f3;color:#5a6585;width:38%;vertical-align:top">' . htmlspecialchars($label) . ":</td>\r\n"
        . '<td style="padding:12px 0;border-bottom:1px solid #e3e8f3;color:#0c1a4b;font-weight:600;word-break:break-word">' . nl2br(htmlspecialchars($value)) . "</td>\r\n"
        . "</tr>\r\n";
}

$emailBody = "<!DOCTYPE html>\r\n<html>\r\n<head><meta charset=\"UTF-8\"></head>\r\n"
    . "<body style=\"margin:0;padding:20px;background:#eef3fb;font-family:'Segoe UI',Arial,sans-serif;font-size:15px;line-height:1.5\">\r\n"
    . "<div style=\"max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden\">\r\n"
    . "<div style=\"background:#0b3fd1;color:#ffffff;padding:24px 30px;font-size:21px;font-weight:bold\">" . htmlspecialchars($emailTitle) . "</div>\r\n"
    . "<div style=\"padding:14px 30px 26px\">\r\n<table style=\"width:100%;border-collapse:collapse\">\r\n" . $rowsHtml . "</table>\r\n</div>\r\n"
    . "<div style=\"background:#0c1a4b;color:#ffffff;padding:16px 30px;font-size:13px\">" . htmlspecialchars(SITE_NAME) . "<br>\r\nSent from the " . $formName . " on " . htmlspecialchars(SITE_DOMAIN) . "</div>\r\n"
    . "</div>\r\n</body>\r\n</html>\r\n";

$subject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$headers = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: base64\r\n";
$headers .= 'From: ' . SITE_NAME . ' <noreply@' . SITE_DOMAIN . ">\r\n";
if ($email !== '') {
    $headers .= 'Reply-To: ' . $email . "\r\n";
}

// Send email. The visitor only sees a confirmation if the mail server takes it.
if (@mail(RECIPIENT_EMAIL, $subject, chunk_split(base64_encode($emailBody)), rtrim($headers))) {
    respond(200, true, 'Thanks. We’ve received your request.');
}

error_log('contact.php: the mail server did not accept an enquiry');
respond(500, false, "We couldn't send your request just now. Your details are still here, so please try again.");
