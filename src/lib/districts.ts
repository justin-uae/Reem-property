/** What each Reem Island district is like, shown on tower and off-plan pages, with its area guide where there is one. */
export const districts: Record<string, { name: string; slug: string; text: string; guide?: string; nearby: string }> = {
  Shams: {
    name: "Shams Abu Dhabi",
    slug: "shams",
    guide: "/guides/shams-abu-dhabi/",
    nearby: "Shams Boutik mall, Reem Central Park and the bridges to Al Maryah Island",
    text: "Shams is the most established district on Reem Island, on its eastern side facing Al Maryah Island. It is home to the Gate Towers, Sun Tower and Sky Tower, and to Shams Boutik, the neighbourhood mall with a Waitrose supermarket, cafés and everyday services. Reem Central Park, waterfront promenades and the mangroves along the island's edge are close by, and Al Maryah Island's offices, The Galleria and Cleveland Clinic Abu Dhabi are a few minutes away by car.",
  },
  "Marina Square": {
    name: "Marina Square",
    slug: "marina-square",
    guide: "/guides/marina-square-reem-island/",
    nearby: "the Marina Square promenade, neighbourhood shops and the bridges into the Tourist Club Area",
    text: "Marina Square is on the western side of Reem Island, closest to Abu Dhabi island and the Tourist Club Area. Its towers stand around a waterfront promenade with cafés, a supermarket and everyday shops at street level, and it was one of the first parts of the island to be completed. The Corniche, Abu Dhabi Mall and downtown are a short drive across the bridges, which makes it popular with people working in the city centre.",
  },
  "City of Lights": {
    name: "City of Lights",
    slug: "city-of-lights",
    guide: "/guides/city-of-lights-reem-island/",
    nearby: "the Radiant Square towers, neighbourhood shops and Reem Mall in Najmat",
    text: "City of Lights, developed by Tamouh, covers the central and western part of Reem Island between Shams and Marina Square. It includes towers such as Sigma, Hydra Avenue and the Radiant Square buildings, with neighbourhood shops and cafés at street level. Reem Mall and Snow Abu Dhabi are a short drive away in Najmat, and the bridges to Abu Dhabi island and Al Maryah Island are close by.",
  },
  Najmat: {
    name: "Najmat Abu Dhabi",
    slug: "najmat",
    guide: "/guides/najmat-abu-dhabi/",
    nearby: "Reem Mall, Snow Abu Dhabi and Mediclinic Reem Mall",
    text: "Najmat Abu Dhabi is the central district of Reem Island, built around Reem Mall, the island's largest shopping centre, with a Carrefour hypermarket, VOX Cinemas and the indoor Snow Abu Dhabi park. Its towers are generally newer than those in Shams, and Mediclinic Reem Mall and GEMS World Academy are in the district. Parts of Najmat are still being developed, so some homes look over plots that will become buildings or parks.",
  },
  Tamouh: {
    name: "Tamouh",
    slug: "tamouh",
    guide: "/guides/tamouh-reem-island/",
    nearby: "Sorbonne University Abu Dhabi, Reem Mall and Al Maryah Island across the canal",
    text: "Tamouh is the western side of Reem Island, facing Al Maryah Island across the canal. It is home to Sorbonne University Abu Dhabi on Hazza Bin Zayed Street and to towers such as Leaf Tower, Julphar Residence, Al Noor Tower and Canal Residence, and several new projects are under way. ADGM Square, The Galleria and Cleveland Clinic Abu Dhabi are across the water, and Reem Mall in Najmat is a short drive away.",
  },

  "Makers District": {
    name: "Makers District",
    slug: "makers-district",
    guide: "/guides/makers-district-reem-island/",
    nearby: "the Pixel complex, independent cafés and public spaces",
    text: "Makers District is IMKAN's mixed-use creative neighbourhood on Reem Island, built around Pixel, its colourful complex of apartments, offices, shops and cafés. The district is planned as a walkable place with public spaces, art and independent food outlets at street level, and it has the feel of a small urban quarter rather than a tower cluster. The rest of Reem Island, including Reem Mall and Shams, is a short drive away.",
  },
};
