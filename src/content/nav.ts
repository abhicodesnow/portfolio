/** Section index shared by the navigation and the footer. */
export const navItems = [
  { id: "about", label: "About", n: "01" },
  { id: "work", label: "Work", n: "02" },
  { id: "stack", label: "Stack", n: "03" },
  { id: "achievements", label: "Achievements", n: "04" },
  { id: "journey", label: "Journey", n: "05" },
  { id: "contact", label: "Contact", n: "06" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];
