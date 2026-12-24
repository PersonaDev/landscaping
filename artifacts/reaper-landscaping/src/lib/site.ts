export const PHONE_DISPLAY = "(916) 847-2095";
export const PHONE_HREF = "tel:+19168472095";
export const SMS_NUMBER = "9168472095";

export interface QA {
  q: string;
  a: string;
}

export interface SourceLink {
  label: string;
  href: string;
}

export interface ServiceInfo {
  slug: string;
  /** Value stored with a request. */
  name: string;
  /** Short line for lists. */
  line: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  includes: string[];
  sections: { heading: string; body: string }[];
  faq: QA[];
  image?: "front" | "side" | "walk";
  related: string[];
}

export const SERVICES: ServiceInfo[] = [
  {
    slug: "lawn-care",
    name: "Regular lawn care",
    line: "Mowing, edging and a clean driveway, on a set schedule.",
    h1: "Lawn care in El Dorado Hills",
    title: "Lawn Care & Mowing in El Dorado Hills, CA",
    description:
      "Regular lawn mowing, edging and weed control in El Dorado Hills from $45 a month. No contract. Send your address and we'll confirm the price for your yard.",
    intro:
      "We mow, edge, trim and blow off the hard surfaces on a schedule you pick. Plans start at $45 a month and there is no contract.",
    includes: [
      "Mowing at a height that suits your grass",
      "Edging along driveways, walks and beds",
      "Trimming around fences, trees and walls",
      "Driveway and walkway blown clean before we leave",
    ],
    sections: [
      {
        heading: "How often your lawn needs cutting",
        body: "Most lawns here are cool-season grass, usually tall fescue. It grows fastest in spring and fall and slows down in summer heat and winter cold. Two visits a month keeps a growing lawn even. One visit a month suits small lawns and the slow season.",
      },
      {
        heading: "Feeding and overseeding at the right time",
        body: "University of California guidance for tall fescue is to fertilize from March to June and again from September to December, and to overseed in fall after dethatching and aerating. We can add either to your regular visits.",
      },
      {
        heading: "You don't need to be home",
        body: "Leave the side gate unlocked and we'll let ourselves in, then text you when the yard is done. If you need to skip a visit, send a text.",
      },
    ],
    faq: [
      {
        q: "What does lawn care cost in El Dorado Hills?",
        a: "Our regular plans start at $45 a month for one visit. The price goes up with more visits and extra services such as bed care. We confirm it for your address before the first visit.",
      },
      {
        q: "Do I have to sign a contract?",
        a: "No. You can stop any time by text.",
      },
      {
        q: "How do I pay?",
        a: "After your first visit, by Venmo, Zelle or check.",
      },
    ],
    image: "front",
    related: ["weed-control-fertilizing", "shrub-trimming", "sod-overseeding"],
  },
  {
    slug: "yard-cleanup",
    name: "Yard cleanup",
    line: "Leaves, overgrowth and debris cleared and hauled away.",
    h1: "Yard cleanup in El Dorado Hills",
    title: "Yard Cleanup & Leaf Removal in El Dorado Hills, CA",
    description:
      "One-time and seasonal yard cleanup in El Dorado Hills. Leaves, weeds, overgrowth and debris cleared and hauled away. Send photos and get a price.",
    intro:
      "One visit to get an overgrown yard back under control. We clear it, bag it and take it with us, so nothing is left at the curb.",
    includes: [
      "Leaves and seasonal debris removed",
      "Overgrown beds and side yards cut back",
      "Weeds pulled from beds and walkways",
      "Clippings and branches hauled off",
    ],
    sections: [
      {
        heading: "Good times to book",
        body: "Late fall, once the oaks have dropped most of their leaves, and spring, when winter growth takes off. Moving in, moving out and getting a house ready to sell are common reasons in between.",
      },
      {
        heading: "Cleanup before fire season",
        body: "El Dorado County requires at least 100 feet of defensible space around structures, or clearance to the property line if that is closer. A cleanup deals with a lot of the dry grass and dead growth. It is not an official inspection, so check the county's current rules for your parcel.",
      },
      {
        heading: "How we price it",
        body: "By the size of the yard, how thick the growth is and how much we haul away. Tell us what's there in the form and we'll text you for photos if we need them.",
      },
    ],
    faq: [
      {
        q: "Do you haul everything away?",
        a: "Yes. Haul-off is part of the job.",
      },
      {
        q: "Can I book a cleanup without a monthly plan?",
        a: "Often, yes. It depends on the season and how full the schedule is. Send the request and we'll tell you if we can fit it in.",
      },
      {
        q: "Do you remove trees?",
        a: "No. We cut back shrubs and anything we can safely reach from a ladder. We don't top or remove trees.",
      },
    ],
    image: "side",
    related: ["shrub-trimming", "mulch-installation", "lawn-care"],
  },
  {
    slug: "shrub-trimming",
    name: "Shrub and hedge trimming",
    line: "Hedges, roses and ornamental grasses shaped and cut back.",
    h1: "Shrub and hedge trimming in El Dorado Hills",
    title: "Shrub & Hedge Trimming in El Dorado Hills, CA",
    description:
      "Hedge shaping, shrub trimming, rose pruning and ornamental grass cutbacks in El Dorado Hills. Cleanup and haul-off included. Send a request for a price.",
    intro:
      "We shape hedges, prune roses and cut back ornamental grasses, then clean up and take the clippings with us.",
    includes: [
      "Boxwood, photinia, pittosporum and other common shrubs",
      "Hedges shaped with power shears",
      "Ornamental grasses cut back",
      "Roses pruned and deadheaded",
    ],
    sections: [
      {
        heading: "Paths, windows and house numbers first",
        body: "We start where growth is in the way: walkways, windows, lights and address numbers. After that we shape the rest so the beds look even.",
      },
      {
        heading: "Oaks are different",
        body: "El Dorado County regulates work on native oaks with a trunk of 6 inches or more. We trim shrubs and ornamentals, not oaks. If an oak needs work, speak to a licensed tree company and the county first.",
      },
      {
        heading: "If your neighborhood has design review",
        body: "Depending on your CC&Rs, the El Dorado Hills Community Services District may need to approve tree removal or landscaping changes. Routine trimming is usually simple, but check before taking anything out.",
      },
    ],
    faq: [
      {
        q: "How high will you trim?",
        a: "Anything we can safely reach from a ladder.",
      },
      {
        q: "Can this be part of a regular plan?",
        a: "Yes. Many people have it done with a seasonal cleanup.",
      },
    ],
    image: "walk",
    related: ["yard-cleanup", "mulch-installation", "lawn-care"],
  },
  {
    slug: "mulch-installation",
    name: "Mulch or bark",
    line: "Fresh bark or mulch, spread to depth and raked to the edges.",
    h1: "Mulch and bark installation in El Dorado Hills",
    title: "Mulch & Bark Installation in El Dorado Hills, CA",
    description:
      "Bark and mulch delivered and spread in El Dorado Hills. Cedar, wood chips, walk-on bark and gorilla hair. Tell us your bed size and get a price.",
    intro:
      "Fresh mulch holds water in the soil, slows weeds and makes old beds look finished. We bring it, spread it and rake it to the edges.",
    includes: [
      "Shredded cedar, wood chips, walk-on bark or gorilla hair",
      "Old mulch taken out first if it needs it",
      "Spread 2 to 3 inches deep",
      "Priced by the cubic yard",
    ],
    sections: [
      {
        heading: "How much you need",
        body: "One cubic yard covers about 108 square feet at 3 inches deep. Many front yards take 2 to 4 yards. Give us rough bed sizes and we'll work it out.",
      },
      {
        heading: "Mulch near the house",
        body: "Bark and wood chips can burn. Where fire is a concern, ask us about gravel or a bare strip next to the walls, and check El Dorado County's current defensible-space guidance.",
      },
      {
        heading: "Weed the beds first",
        body: "Mulch over live weeds only hides them for a few weeks. We clear the bed before we spread anything new.",
      },
    ],
    faq: [
      {
        q: "Which mulch should I pick?",
        a: "Walk-on bark is tidy on flat beds. Gorilla hair knits together and stays put better on a slope. We can bring you options.",
      },
      {
        q: "Do I need to buy the mulch?",
        a: "No. We price it with the material and delivery included.",
      },
    ],
    image: "walk",
    related: ["yard-cleanup", "weed-control-fertilizing", "shrub-trimming"],
  },
  {
    slug: "sprinkler-repair",
    name: "Sprinkler or drip repair",
    line: "Broken heads, clogged drip lines and timer problems.",
    h1: "Sprinkler and drip repair in El Dorado Hills",
    title: "Sprinkler & Drip Repair in El Dorado Hills, CA",
    description:
      "Sprinkler head replacement, drip repair and timer setup in El Dorado Hills. Tell us what's leaking or dry and we'll confirm if we can fix it.",
    intro:
      "We replace broken heads, clear clogged drip emitters and sort out timers. Tell us what you're seeing and we'll say whether it's a job we take before you book.",
    includes: [
      "Pop-up and rotary heads replaced",
      "Drip emitters flushed or replaced",
      "Timers set for the season",
      "Each zone run and checked",
    ],
    sections: [
      {
        heading: "What to look for",
        body: "A dry patch usually means a blocked, tilted or broken head. A strip that is suddenly greener can be a slow leak. Mist instead of drops points to pressure that is too high. Water on the sidewalk means a head is aimed wrong.",
      },
      {
        heading: "Fix leaks quickly",
        body: "Local water suppliers prohibit water waste, including water running off into the street. A quick repair costs less than a month of it.",
      },
      {
        heading: "What we don't do",
        body: "We don't install complete irrigation systems. If your yard needs one, we'll say so.",
      },
    ],
    faq: [
      {
        q: "Can you find a leak I can't see?",
        a: "We run each zone and look for wet spots, low pressure and damaged heads. If the leak is in the main line or under concrete, you may need a plumber.",
      },
      {
        q: "My home uses recycled water outside. Does that matter?",
        a: "Yes. Tell us in the request. Homes on recycled water have extra rules about who can work on the irrigation.",
      },
    ],
    related: ["lawn-care", "sod-overseeding", "mulch-installation"],
  },
  {
    slug: "weed-control-fertilizing",
    name: "Weed control and fertilizing",
    line: "Seasonal feeding and weed treatment for lawns and beds.",
    h1: "Weed control and fertilizing in El Dorado Hills",
    title: "Weed Control & Lawn Fertilizing in El Dorado Hills, CA",
    description:
      "Lawn fertilizing and weed control through the year in El Dorado Hills. Add it to a mowing plan or book it alone. Send your address for a price.",
    intro:
      "Four visits a year, timed to how grass grows here. Add it to a mowing plan or book it by itself.",
    includes: [
      "Early spring treatment to stop weeds sprouting",
      "Late spring feed",
      "Slow-release summer feed",
      "Fall feed for the roots",
    ],
    sections: [
      {
        heading: "Why timing matters",
        body: "A pre-emergent only works before weed seeds sprout, so late is the same as not at all. For tall fescue, University of California guidance puts feeding in March to June and September to December.",
      },
      {
        heading: "Thick grass is the best weed control",
        body: "Weeds fill bare spots. Mowing at the right height, even watering and fall overseeding do more over a year than spraying alone.",
      },
      {
        heading: "Pets and kids",
        body: "Tell us who uses the yard. We'll let you know what is going down and how long to stay off it.",
      },
    ],
    faq: [
      {
        q: "Can I book this without mowing?",
        a: "Yes. It costs less when it's added to a regular plan.",
      },
      {
        q: "How soon will the weeds die?",
        a: "Treated broadleaf weeds usually fade over one to three weeks. Some tough ones need a second treatment.",
      },
    ],
    image: "front",
    related: ["lawn-care", "sod-overseeding", "yard-cleanup"],
  },
  {
    slug: "sod-overseeding",
    name: "New sod or overseeding",
    line: "Patchy lawns reseeded in fall or replaced with sod.",
    h1: "Sod and overseeding in El Dorado Hills",
    title: "Sod Installation & Overseeding in El Dorado Hills, CA",
    description:
      "Fix a thin or dead lawn in El Dorado Hills. Aeration and overseeding in fall, or new sod in spring and fall. Tell us the size and get a price.",
    intro:
      "If the lawn is thin, we aerate and overseed it. If it's gone, we prepare the soil and lay new sod.",
    includes: [
      "Old lawn cut low or removed",
      "Soil loosened, leveled and fed",
      "Fescue seed or sod to suit sun and water",
      "A watering schedule for the first 30 days",
    ],
    sections: [
      {
        heading: "Seed or sod?",
        body: "Seed costs less and works when at least half the lawn is alive. Sod costs more and gives you a green yard the same day. Both need steady water while the roots take.",
      },
      {
        heading: "When to do it",
        body: "Fall is best for overseeding cool-season grass. Sod goes down well from March to May and in September and October. We avoid laying either in high summer.",
      },
      {
        heading: "Before you replace a lawn",
        body: "Fix the sprinklers first, or the new grass will die in the same spots. Your CC&Rs may also ask for approval when a front yard changes.",
      },
    ],
    faq: [
      {
        q: "How long before we can walk on it?",
        a: "Keep off new sod for about two weeks, and longer for heavy play. New seed needs four to six weeks.",
      },
      {
        q: "Will you take the old lawn away?",
        a: "Tell us the rough size and whether you want it hauled off, and we'll price it that way.",
      },
    ],
    related: ["lawn-care", "sprinkler-repair", "weed-control-fertilizing"],
  },
];

/** Questions on the homepage. */
export const FAQ_ITEMS: QA[] = [
  {
    q: "How do I pay?",
    a: "After your first visit, by Venmo, Zelle or check.",
  },
  {
    q: "Do I need to be home?",
    a: "No. Leave the side gate unlocked and we'll let ourselves in. We'll text you when we're done.",
  },
  {
    q: "What if I need to skip a visit?",
    a: "Text us. There's no charge for skipping.",
  },
  {
    q: "Do you do one-time cleanups?",
    a: "Often, yes. It depends on the season and how full the schedule is. Send a request and we'll tell you if we can fit it in.",
  },
  {
    q: "Is there a contract?",
    a: "No. You can cancel any time by text.",
  },
  {
    q: "What areas do you serve?",
    a: "El Dorado Hills, Folsom, Granite Bay, Roseville, Rocklin, Sacramento, Cameron Park and Shingle Springs. If you're not sure, put your address in the request and we'll tell you.",
  },
];

export const SERVICE_OPTIONS = [
  ...SERVICES.map((service) => service.name),
  "Commercial or HOA property",
  "Something else",
];

export interface AreaInfo {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** A photo of our work. It does not have to be from this town. */
  image: "front" | "side" | "walk";
  notes: { heading: string; body: string; source?: SourceLink }[];
  popular: { slug: string; why: string }[];
  faq: QA[];
}

const COUNTY_DEFENSIBLE: SourceLink = {
  label: "El Dorado County defensible space rules",
  href: "https://www.eldoradocounty.ca.gov/Public-Safety-Justice/Wildfire-Disaster/Office-of-Wildfire-Preparedness-and-Resilience/Defensible-Space/Defensible-Space-Ordinance",
};
const COUNTY_OAKS: SourceLink = {
  label: "El Dorado County oak rules",
  href: "https://www.eldoradocounty.ca.gov/Land-Use/Planning-and-Building/Planning-Division/Zoning/Oak-Resources-Conservation-Ordinance",
};

/** Things a homeowner in El Dorado Hills needs to know. Shown on the homepage. */
export const EDH_NOTES: AreaInfo["notes"] = [
  {
    heading: "Green cart every other week",
    body: "Yard waste goes in the green-lid cart with food scraps, and it's collected every other week. A big cleanup fills it many times over, so we haul ours away.",
    source: {
      label: "El Dorado Hills CSD waste and recycling",
      href: "https://www.eldoradohillscsd.org/residents/solid_waste___recycling.php",
    },
  },
  {
    heading: "Some changes need approval",
    body: "Depending on your CC&Rs, new landscaping and tree removal may need design review before work starts. Mowing and routine care don't change the design.",
    source: {
      label: "El Dorado Hills CSD design review",
      href: "http://www.eldoradohillscsd.org/residents/design_review/",
    },
  },
  {
    heading: "100 feet of defensible space",
    body: "The county requires clearance around each structure, up to the property line if that's closer. Keeping grass short and beds clear through spring makes it easier.",
    source: COUNTY_DEFENSIBLE,
  },
];

export const AREAS: AreaInfo[] = [
  {
    slug: "folsom",
    name: "Folsom",
    title: "Landscaping & Lawn Care in Folsom, CA",
    description:
      "Lawn care, yard cleanup and sprinkler repair in Folsom from a crew based next door in El Dorado Hills. Send your address and get a price.",
    h1: "Landscaping and lawn care in Folsom",
    intro:
      "We're based in El Dorado Hills, just up Highway 50, and take regular lawn care and one-time jobs in Folsom.",
    image: "front",
    notes: [
      {
        heading: "No watering for 48 hours after rain",
        body: "Folsom is at its basic water stage. You can't water during measurable rain or for 48 hours after it, and water can't run off into the street. If your timer ignores the weather, we can reset it for the season.",
        source: {
          label: "City of Folsom water stage",
          href: "https://www.folsom.ca.us/government/environmental-water-resources/water-conservation/water-conservation-stage-and-drought-information",
        },
      },
      {
        heading: "Weekly green bin",
        body: "The city collects green bins every week, so normal clippings are easy to deal with between visits. For leaves in bulk or an overgrown side yard, book a cleanup with haul-off.",
        source: {
          label: "City of Folsom residential collection",
          href: "https://www.folsom.ca.us/government/public-works/solid-waste/residential",
        },
      },
      {
        heading: "Two water suppliers",
        body: "Homes north of Lake Nimbus are served by San Juan Water District, so rules and rebates can differ from one side of town to the other. Check your bill before you buy a new controller.",
        source: {
          label: "San Juan Water District in Folsom",
          href: "https://www.sjwd.org/city-of-folsom",
        },
      },
    ],
    popular: [
      { slug: "lawn-care", why: "Two visits a month through spring and fall, fewer in winter." },
      { slug: "sprinkler-repair", why: "Overspray and runoff break the city's water rules." },
      { slug: "yard-cleanup", why: "For the leaf drop that a weekly bin can't hold." },
    ],
    faq: [
      {
        q: "Do you charge more to come to Folsom?",
        a: "The price depends on your yard and how often we visit. We confirm it for your address before the first visit.",
      },
      {
        q: "Can you set my sprinkler timer to follow the rain rule?",
        a: "We can program most timers for the season. A weather-based controller does it automatically, and we can tell you if yours has that feature.",
      },
    ],
  },
  {
    slug: "cameron-park",
    name: "Cameron Park",
    title: "Landscaping & Yard Care in Cameron Park, CA",
    description:
      "Yard cleanup, weed clearing and lawn care in Cameron Park. We haul the debris away. Send your address and tell us what the yard needs.",
    h1: "Landscaping and yard care in Cameron Park",
    intro:
      "Clay soil, dry grass and no weekly yard-waste cart. Cameron Park yards need a different plan, and hauling is part of ours.",
    image: "side",
    notes: [
      {
        heading: "Keep annual grass to 4 inches",
        body: "The Community Services District's weed rules cover lots with and without a house. Its guidance is annual grass no higher than 4 inches from 30 to 100 feet around a building.",
        source: {
          label: "Cameron Park CSD defensible space",
          href: "https://www.cameronpark.org/defensible-space",
        },
      },
      {
        heading: "Yard waste goes by pickup voucher",
        body: "The district describes yearly vouchers for a scheduled pickup of paper sacks, up to 30 at a time. If your pile is bigger than that, or you'd rather not bag it, we take it with us.",
        source: {
          label: "Cameron Park CSD green waste",
          href: "https://cameronpark.org/organics-and-green-waste",
        },
      },
      {
        heading: "Water soaks in slowly",
        body: "Rescue soils, found around Cameron Park, have sandy loam on top and clay loam below. Long sprinkler runs puddle and drain off. Short cycles with a break between them work better.",
        source: {
          label: "USDA description of Rescue soils",
          href: "https://soilseries.sc.egov.usda.gov/OSD_Docs/R/RESCUE.html",
        },
      },
      {
        heading: "Design approval in some neighborhoods",
        body: "Where CC&Rs apply, planting or taking out landscaping needs approval. Routine maintenance is exempt.",
        source: {
          label: "Cameron Park review handbook",
          href: "https://www.cameronpark.org/files/084116ea1/Architectural+Review+Committee+Handbook.pdf",
        },
      },
    ],
    popular: [
      { slug: "yard-cleanup", why: "Dry grass and brush cleared before summer, and hauled off." },
      { slug: "weed-control-fertilizing", why: "Early spring treatment means less to cut in May." },
      { slug: "mulch-installation", why: "Covers bare clay so beds hold water and grow fewer weeds." },
    ],
    faq: [
      {
        q: "Can you clear a vacant lot in Cameron Park?",
        a: "Tell us the lot size and what's growing. Small lots with grass and light brush are often fine. Heavy brush or steep ground may need a company with bigger equipment.",
      },
      {
        q: "When should I clear dry grass?",
        a: "In spring, after the rain stops and before it dries out completely. The district inspects vacant lots around May.",
      },
    ],
  },
  {
    slug: "shingle-springs",
    name: "Shingle Springs",
    title: "Yard Care & Cleanup in Shingle Springs, CA",
    description:
      "Yard care for larger lots in Shingle Springs: cleanup, weed clearing, trimming and lawn care near the house. Send your address for a price.",
    h1: "Yard care and cleanup in Shingle Springs",
    intro:
      "On a bigger property, most of the work is close to the house. We look after the lawn, beds and paths, and clear the growth around them.",
    image: "walk",
    notes: [
      {
        heading: "Clearing around the house",
        body: "The county asks for at least 100 feet around each structure, or to your property line. If a neighbor's building is closer than that to your side, clearing your part falls to you.",
        source: COUNTY_DEFENSIBLE,
      },
      {
        heading: "Think before cutting an oak",
        body: "Native oaks with a single trunk of 6 inches or more are regulated by the county, and those of 36 inches or more count as Heritage Trees. Approved defensible-space work is exempt. We trim shrubs and grass and leave oaks to tree companies.",
        source: COUNTY_OAKS,
      },
      {
        heading: "Yard waste pickup varies by address",
        body: "Where the regular organics service isn't offered, pickup works by voucher and appointment. We take away what we cut.",
        source: {
          label: "El Dorado Disposal yard waste",
          href: "https://www.eldoradodisposal.com/services/residential/residential-yard-waste",
        },
      },
    ],
    popular: [
      { slug: "yard-cleanup", why: "Grass, leaves and brush near the house, cleared and removed." },
      { slug: "shrub-trimming", why: "Keeps growth off walls, paths and the driveway." },
      { slug: "lawn-care", why: "Regular mowing for the lawn you actually use." },
    ],
    faq: [
      {
        q: "Will you mow several acres?",
        a: "Our regular plans are for home lawns and yards. For open acreage, send the size and we'll tell you honestly if it fits our equipment.",
      },
      {
        q: "We're on a well. Does that matter?",
        a: "It can affect sprinkler pressure and how long each zone should run. Mention it in the request.",
      },
    ],
  },
  {
    slug: "granite-bay",
    name: "Granite Bay",
    title: "Landscape Maintenance in Granite Bay, CA",
    description:
      "Lawn care, hedge trimming and bed care for Granite Bay homes. Regular visits or one-time work. Send your address and get a price for your property.",
    h1: "Landscape maintenance in Granite Bay",
    intro:
      "Regular care for lawns, hedges and beds, priced for the size of the property and how often you want us there.",
    image: "walk",
    notes: [
      {
        heading: "Broken sprinklers have a deadline",
        body: "San Juan Water District's basic stage has no set watering days, but it bans runoff and gives you 5 working days to repair a broken sprinkler. Send us the zone and what it's doing.",
        source: {
          label: "San Juan Water District stage rules",
          href: "https://www.sjwd.org/files/dd2c7cc81/Water+Conservation+Stage+Requirements.pdf",
        },
      },
      {
        heading: "Money back on a smart controller",
        body: "The district lists a rebate of half the cost of a weather-based controller, up to $500. Call them before you buy, because the terms can change.",
        source: {
          label: "San Juan Water District controller rebate",
          href: "https://www.sjwd.org/weather-based-irrigation-controller-rebate",
        },
      },
      {
        heading: "Grass at 4 inches or less",
        body: "South Placer Fire asks for 100 feet of defensible space, with annual grass kept to 4 inches between 30 and 100 feet from the house.",
        source: {
          label: "South Placer Fire defensible space",
          href: "https://www.southplacerfire.org/wp-content/uploads/DefensibleSpaceFlyer.pdf",
        },
      },
    ],
    popular: [
      { slug: "lawn-care", why: "Set visits so a larger lawn never gets ahead of you." },
      { slug: "shrub-trimming", why: "Hedges and ornamentals kept level and off the paths." },
      { slug: "sprinkler-repair", why: "Broken heads fixed inside the district's deadline." },
    ],
    faq: [
      {
        q: "Does the $45 plan apply to Granite Bay?",
        a: "It's our starting price for a small yard with one visit a month. Larger properties cost more. We'll give you the price for yours before any work starts.",
      },
      {
        q: "Can you work with our gate code?",
        a: "Yes. Don't put it in the form. We'll ask for it by phone or text once the visit is booked.",
      },
    ],
  },
];

export const OTHER_AREAS = ["Roseville", "Rocklin", "Sacramento"];

export function getService(slug: string) {
  return SERVICES.find((service) => service.slug === slug);
}

export function getArea(slug: string) {
  return AREAS.find((area) => area.slug === slug);
}
