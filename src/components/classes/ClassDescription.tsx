import type { AnyClassDefinition } from '../../data/classes';
import { classLore } from '../../utils/classCatalog';

const paragraphs = (text: string) => text.split(/\n\s*\n/);

/** Introduction and role of a class, as plain text; nothing when it has no text at all. */
export function ClassDescription({ cls }: { cls: AnyClassDefinition }) {
  const lore = classLore(cls);
  if (!lore) return null;
  return (
    <div className="class-lore">
      {paragraphs(lore.intro).map((p, i) => <p key={i}>{p}</p>)}
      {lore.role && paragraphs(lore.role).map((p, i) => (
        <p key={`role-${i}`}>{i === 0 && <strong>Ruolo: </strong>}{p}</p>
      ))}
    </div>
  );
}
