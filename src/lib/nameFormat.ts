export interface StandardizedNameInput {
  firstName?: string | null;
  middleInitial?: string | null;
  lastName?: string | null;
  penName?: string | null;
}

export interface StandardizedNameResult {
  firstName: string | null;
  middleInitial: string | null;
  lastName: string | null;
  penName: string | null;
  displayName: string;
}

function cleanPart(raw?: string | null): string {
  return (raw ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

function toTitleCase(input: string): string {
  return input
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function formatStandardizedEditorName(
  input: StandardizedNameInput
): StandardizedNameResult {
  const rawFirst = cleanPart(input.firstName);
  const rawMiddle = cleanPart(input.middleInitial).replace(/\./g, '');
  const rawLast = cleanPart(input.lastName);
  const rawPen = cleanPart(input.penName);

  const firstName = rawFirst ? toTitleCase(rawFirst).slice(0, 40) : null;
  const middleInitial = rawMiddle
    ? `${rawMiddle.charAt(0).toUpperCase()}`
    : null;
  const lastName = rawLast ? toTitleCase(rawLast).slice(0, 40) : null;
  const penName = rawPen ? rawPen.slice(0, 60) : null;

  if (penName) {
    return {
      firstName,
      middleInitial,
      lastName,
      penName,
      displayName: penName,
    };
  }

  const realParts = [
    firstName,
    middleInitial ? `${middleInitial}.` : null,
    lastName,
  ].filter(Boolean);

  return {
    firstName,
    middleInitial,
    lastName,
    penName: null,
    displayName: realParts.length > 0 ? realParts.join(' ') : 'Editorial Desk Editor',
  };
}
