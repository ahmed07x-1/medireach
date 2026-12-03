// Reads the logged-in user that Login.tsx saves in localStorage.
export function getCurrentUser(fallbackName: string) {
  let name = "";

  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    name = (user?.name || "").trim();
  } catch {
    // Ignore a missing or damaged value and use the fallback.
  }

  const displayName = name || fallbackName;

  const initials = displayName
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return { name: displayName, initials };
}
