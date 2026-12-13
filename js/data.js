/* ==========================================================
   data.js - ALL attraction information lives here.
   This file is the single source for attraction content. script.js reads
   these records to build cards, so changing a name or photo here updates
   every page that displays that attraction.
   ========================================================== */

// Shown if a local photo cannot load.
const FALLBACK_IMAGE = "media/images/fallback-leicester.svg";

const attractions = [
    /*
     * Each object represents one place:
     * id is the stable key saved by the favourites feature;
     * category is the filter value, while categoryLabel is shown to visitors;
     * intro/detail/tip/highlights supply the card and expanded information;
     * image and alt provide the photo path and its accessible description;
     * website links to the attraction's official site.
     */
    {
        id: "space-centre",
        name: "National Space Centre",
        category: "museum",
        categoryLabel: "Museum",
        area: "Belgrave, north of the city centre",
        intro: "One of Leicester's most popular attractions, with space exhibitions, rockets and interactive displays.",
        detail: "Explore galleries about space exploration, see the Rocket Tower and watch shows in the planetarium. A good all-weather day out for families and school trips.",
        tip: "Allow a few hours and book tickets online if you can.",
        highlights: ["Rocket Tower", "Planetarium shows", "Hands-on galleries"],
        image: "media/images/space-centre.webp",
        alt: "Exterior view of the National Space Centre in Leicester, showing the Rocket Tower and distinctive domed entrance",
        website: "https://spacecentre.co.uk"
    },
    {
        id: "leicester-cathedral",
        name: "Leicester Cathedral",
        category: "historic",
        categoryLabel: "Historic",
        area: "Old Town, St Martins",
        intro: "A historic cathedral known for its architecture and as the burial place of King Richard III.",
        detail: "The cathedral sits in Leicester's medieval Old Town. Visitors can see the tomb of King Richard III and enjoy the calm interior and its history.",
        tip: "Combine it with the King Richard III Visitor Centre, which is a short walk away.",
        highlights: ["Tomb of King Richard III", "Old Town setting", "Historic architecture"],
        image: "media/images/leicester-cathedral.webp",
        alt: "Exterior view of Leicester Cathedral beside St Martins Square, with its stone tower and historic facade",
        website: "https://www.leicestercathedral.org"
    },
    {
        id: "richard-iii-centre",
        name: "King Richard III Visitor Centre",
        category: "historic",
        categoryLabel: "Historic",
        area: "St Martin's, Old Town",
        intro: "Tells the story of King Richard III and his discovery, using exhibits and interactive displays.",
        detail: "Learn how the king's remains were found in Leicester and why the discovery became world news. Suitable for teenagers and adults who like history.",
        tip: "Visit the cathedral afterwards to see the tomb.",
        highlights: ["Story of the discovery", "Interactive exhibits", "Close to the cathedral"],
        image: "media/images/richard-iii-centre.webp",
        alt: "A visitor looking down at the marked excavation area where King Richard III's remains were found inside the visitor centre",
        website: "https://kriii.com"
    },
    {
        id: "abbey-park",
        name: "Abbey Park",
        category: "park",
        categoryLabel: "Park",
        area: "North of the city centre",
        intro: "A beautiful green space close to the centre, perfect for relaxing and outdoor activities.",
        detail: "Walk beside the river, enjoy the gardens and lakes, and see the remains of Leicester Abbey. A good place for a picnic.",
        tip: "Bring a picnic and spend a free afternoon outdoors.",
        highlights: ["Gardens and lakes", "Walking paths", "Abbey ruins nearby"],
        image: "media/images/abbey-park.webp",
        alt: "Stone remains of Leicester Abbey beside the green lawns and mature trees at Abbey Park",
        website: "https://www.leicester.gov.uk"
    },
    {
        id: "curve-theatre",
        name: "Curve Theatre",
        category: "culture",
        categoryLabel: "Culture",
        area: "Cultural Quarter, Rutland Street",
        intro: "A modern performing arts venue hosting shows, concerts and events throughout the year.",
        detail: "Curve is known for its striking glass building and for musicals and live performances. It is in Leicester's Cultural Quarter, near cafes and bars.",
        tip: "Check the what's-on listings and book ahead for popular shows.",
        highlights: ["Musicals and live shows", "Modern glass building", "Cultural Quarter location"],
        image: "media/images/curve-theatre.webp",
        alt: "The glass-fronted Curve Theatre illuminated after dark, beside Rutland Street in Leicester's Cultural Quarter",
        website: "https://www.curveonline.co.uk"
    },
    {
        id: "victoria-park",
        name: "Victoria Park",
        category: "park",
        categoryLabel: "Park",
        area: "London Road, south of the city centre",
        intro: "A large green space ideal for leisure, exercise and outdoor events.",
        detail: "Open parkland with tree-lined paths, popular for walking, running and events. A short distance from the city centre and the universities.",
        tip: "Good for a break from sightseeing and for exercise.",
        highlights: ["Open parkland", "Tree-lined paths", "Popular for events"],
        image: "media/images/victoria-park.webp",
        alt: "Tree-lined Peace Walk in Victoria Park stretching towards the Leicester War Memorial",
        website: "https://www.leicester.gov.uk"
    }
];
