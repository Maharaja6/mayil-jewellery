// Six slots for the landing page slider.
// The screenshots are in public/reviews/ as review-1 ... review-6
// (.jpg, .png, .webp or .jpeg all work). The text below is only the sample card
// that shows if a screenshot file is missing.
export const reviews = [
  { image: "/reviews/review-1", name: "Priya", text: "Necklace romba nalla irukku. Photo la paatha madhiri thaan, packing um super!", time: "10:42 am" },
  { image: "/reviews/review-2", name: "Divya", text: "Jhumka light ah irukku, full day potta kooda kaadhu valikala. Thank you!", time: "6:15 pm" },
  { image: "/reviews/review-3", name: "Meena", text: "Bridal set kalyanathukku vaangunen. Ellarum compliment panninanga.", time: "9:03 am" },
  { image: "/reviews/review-4", name: "Sangeetha", text: "Delivery 4 days la vandhuchu. Colour kooda fade aagala.", time: "2:30 pm" },
  { image: "/reviews/review-5", name: "Kavitha", text: "Price kammi, quality nalla irukku. Next month innum vaangaren.", time: "11:20 am" },
  { image: "/reviews/review-6", name: "Revathi", text: "Haram set super. Friends ku um recommend panniten.", time: "8:45 pm" },
];

// These screenshots are demo content, not verified customer reviews.
// Keep this true while the demo screenshots are on the site. Set it to false only after
// you replace them with screenshots from real customers.
export const SAMPLE_REVIEWS = true;