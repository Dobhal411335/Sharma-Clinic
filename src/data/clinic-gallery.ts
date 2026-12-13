export type GalleryCategory =
  | "interior"
  | "facilities"
  | "team"
  | "activities";

export type ClinicGalleryItem = {
  id: string;
  category: GalleryCategory;
  label: string;
  title: string;
  src?: string;
  alt?: string;
  placeholder?: string;
  icon?: "door-open" | "armchair" | "users" | "building-2";
  featured?: boolean;
  tone?: "cream" | "mint";
  aspect?: "4/3" | "3/2";
};

export const GALLERY_CATEGORIES: { id: "all" | GalleryCategory; label: string }[] = [
  { id: "all", label: "All Photos" },
  { id: "interior", label: "Clinic Interior" },
  { id: "facilities", label: "Medical Facilities" },
  { id: "team", label: "Our Team" },
  { id: "activities", label: "Clinic Activities" },
];

export const WALKTHROUGH_THUMBNAIL =
  "https://lh3.googleusercontent.com/aida/ALJJyrCbiyNJnahFS7xl9soBOwGTU_hXmh8mp32V8k76wQZ9xbBqNHFTk8Q2uXl2eF510yHoABZxg_qFzz3ZgYWLgF7Ee9qUMbYPvSdQRiBxXjDyAjWde3MWZAoRZD0cMqrB6DivjpjjSl490bmEMA6rHhZlbwZmZ8WWDwIQQn7w3YVo32JIwqjjEQwqfck8ECF0FggXE0SLJSWYEOv5Uz39euq-H1yuC8url-SJHFFeIrGQ6mmA0tKCRap4DTVbXojnbQ";

export const CLINIC_GALLERY_ITEMS: ClinicGalleryItem[] = [
  {
    id: "reception-desk",
    category: "interior",
    label: "Clinic Interior",
    title: "Clinic Reception & Front Desk",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrD1pTSI3FcfcsgsnjwQfp3VqmGw8hy_FbatwAoYO7wCTf7V7KtJYAfTjxp_fqlnfG-jS2FgwXw15-VPPvJ3lbyRX6dqPZ6R9ptNyiV5tLwLjxLMzNa3k1z6Hk7VqAz80xgm2HRvzPgeoFkgwcQI3XYMmT5FJoqaZCrJ9GBZT8KgJpYr6wTte9c3nOU_NQMy2lppaVCDFVkCz2SNs0JxTCR6EFd7f4r-LOzYFMlCj3uKycNRoELV7PdFap8ALl3O",
    alt: "Sharma Clinic reception and patient welcome desk",
    featured: true,
    aspect: "4/3",
  },
  {
    id: "interior-wing",
    category: "interior",
    label: "Clinic Interior",
    title: "Clinic Interior & Consultation Wing",
    src: WALKTHROUGH_THUMBNAIL,
    alt: "Calm modern clinic interior corridor",
    aspect: "4/3",
  },
  {
    id: "consultation-room",
    category: "facilities",
    label: "Medical Facilities",
    title: "Doctor Consultation Room",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrBl3JY8ACrR_-xc89RlT6Qnz6TxeW5m4KArhUHqiqzGP5v1pknomy18ZMAsL0fvPA11b3zvhT50bVHjMPN3O21Nj9U2EOQqO39t_oUdKVwtYH9NpPfCDgnMJAo3bA5hYYP39AoA-bv1YR0YdUw3WVNGW6DuaGdDAEyMyDKVAxqxq1wZST1lAi_a-OdvgjhGbKCe66bU3kajxXlf-t5sVLUamMmYbbCBu--D1jEr9ih0rWGWK5-Hwmk5PZ1p",
    alt: "Private doctor consultation room",
    aspect: "4/3",
  },
  {
    id: "main-entrance",
    category: "interior",
    label: "Clinic Interior",
    title: "Main Entrance",
    placeholder: "[Clinic Photo Placeholder — Main Entrance]",
    icon: "door-open",
    tone: "cream",
    aspect: "3/2",
  },
  {
    id: "waiting-area",
    category: "interior",
    label: "Clinic Interior",
    title: "Patient Waiting Area",
    placeholder: "[Clinic Photo Placeholder — Patient Waiting Lounge]",
    icon: "armchair",
    tone: "mint",
    aspect: "3/2",
  },
  {
    id: "examination-room",
    category: "facilities",
    label: "Medical Facilities",
    title: "Medical Examination Room",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrCWOSq3-FJt5iTTl2kMkcE718UVNGIjjDEChWt-No3jRZ-yKxVk5S1EzWLPv9pbAZV1rAI3vf6NettZVQlKCk5LwGJJutiiWUBBBCo5gssxOsz6RAG_IMo7fJdLIp02E3DLt2TakZyzBVqthq93mOf0p0EFJK2wn56jv2Z-VqXyzc-N0AEkeTVshDMNl_G9j2O28jnn2n662JEbvj5oyM8PRFJ7UeMZseLJ3TxcIOLQXQ4_EaZ7FQ6TFtHW_3dFjDXpMbTo",
    alt: "Medical examination room",
    aspect: "3/2",
  },
  {
    id: "clinic-facilities",
    category: "facilities",
    label: "Medical Facilities",
    title: "Clinic Facilities & Diagnostics",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrBBGcT0-BtI5MCyxCDBR5PE2DTELDKqmHo4l3oDbRUXWwLxCkaAANeDO9Dj2Y8Gni2E-I_5e25p7iiigPkcbxkNszBGyq4THKzsPkR3J4Ebu726OYajCs9pYoH56TCfWnFi9YwjZKtPhzQf4ewcvWqlis5QRcU9woZRjMcwTmQb2C3ZrH5WdChrgcDGxLkX013MBuIMEGEK_-fREgD1QQojb1_TYH_gAu-wVxV1boy1z6EKmoBc-f4jtP1j-Cl_",
    alt: "Dermatology and clinical care facilities",
    aspect: "4/3",
  },
  {
    id: "medical-team",
    category: "team",
    label: "Our Team",
    title: "Our Medical Team",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrCBv7OeL8ut2GRGjtkzG7ShA5qjgjv81QUgBU7yMUFQu8shx4BQHAr-pFkJXqLp_CfMKOJlJmiMpWanskhgLWYyx-6DFMLtNqCN7zrJmoZXVqXULc0Kkejdx7aaLE61TP0dJbnkW8GhXkO3ZFL06LqCWBxkbclzLP_xOJKfp-gQGaZn2ueeUXzCVI7G1DLfoK4apTT3YH-n87CzCVNZY4NqzBDkf1u-zorpkyrsPOWL4uhd",
    alt: "Sharma Clinic medical team",
    aspect: "4/3",
  },
  {
    id: "doctors-working",
    category: "team",
    label: "Our Team",
    title: "Doctors Working in the Clinic",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrD9zcOGDIB2onQDPL2S6UTBtshPOw-ZFpGXIDCyCVs556Gsq7WGGhlbtegpzj-3QgANdrLdBudXADfQ8-6sCj74DClYTMoWFojFxxz1aWNi9t4MDQBr5e2D8s82lYvWPnXaZNxVUc252wGArGPVk2ccsaSpYO_VxPs-zLbXNgHaaI6Wj20WWzwskv3eY8r1Ka_Vtk4y4jcRpp7rVYrdZlCXFbfjdXKSJZ1T8GL-5MF3abnPJDBJPMWQuaPQ6lNXrj8",
    alt: "Doctors collaborating and consulting in the clinic",
    aspect: "4/3",
  },
  {
    id: "awareness-activities",
    category: "activities",
    label: "Clinic Activities",
    title: "Healthcare Awareness Activities",
    src: "https://lh3.googleusercontent.com/aida/ALJJyrBeJLYOTOZPuOYet2HMzQ189uC662dHcYCKlyLNOOJhvr126RGbFVl9yjdy7O5_KkFD2RIowe8ZTzh-bBML6j5TsSrZhRe4Mc-ilJsYJNvfhRgFUMM5iO2iklswZXayVEXZuV_ddgg4aEbe3gb8-kvvrOcAFCZBkmvvXx3s8-4vmOMP1wEfWqX9gWIQuTpM892o4XwWCTDd7gnUq8hzNDgVK-5s3m76ALwj9VAjkxhj8x0I8Q",
    alt: "Healthcare awareness and patient education activities",
    aspect: "3/2",
  },
  {
    id: "staff-environment",
    category: "team",
    label: "Our Team",
    title: "Staff & Team Environment",
    placeholder: "[Clinic Photo Placeholder — Care & Support Staff]",
    icon: "users",
    tone: "cream",
    aspect: "3/2",
  },
  {
    id: "clinic-exterior",
    category: "activities",
    label: "Clinic Exterior",
    title: "Clinic Exterior",
    placeholder: "[Clinic Photo Placeholder — South Extension I Facade]",
    icon: "building-2",
    tone: "mint",
    aspect: "3/2",
  },
];
