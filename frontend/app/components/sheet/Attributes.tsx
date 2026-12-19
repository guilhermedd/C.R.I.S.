import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import wheel from "~/assets/attributes-wheel.png";
import { ATTRIBUTE_FIELDS } from "~/constants/attributes";
import type { UpdateSheet } from "~/lib/useCharacterSheet";
import type { Attribute } from "~/types/character";
import { NumberInput } from "./inputs";

const MAX_ATTRIBUTE = 10; // limite do banco

export default function Attributes({
  attributes,
  update,
}: {
  attributes: Attribute;
  update: UpdateSheet;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-80" style={{ containerType: "inline-size" }}>
      <button
        type="button"
        onClick={() => setEditing(!editing)}
        aria-label={editing ? "Concluir edição dos atributos" : "Editar atributos"}
        className="absolute right-0 top-0 z-10 cursor-pointer text-white hover:text-purple-400"
      >
        {editing ? <Check size={22} /> : <Pencil size={20} />}
      </button>

      <img src={wheel} alt="" className="block w-full select-none" draggable={false} />

      {ATTRIBUTE_FIELDS.map(({ key, label, x, y }) => (
        <div
          key={key}
          className="absolute -translate-x-1/2 -translate-y-1/2 leading-none text-white"
          style={{ left: `${x}%`, top: `${y}%`, fontSize: "9cqw" }}
        >
          {editing ? (
            <NumberInput
              label={label}
              value={attributes[key]}
              min={0}
              max={MAX_ATTRIBUTE}
              onChange={(value) => update({ [key]: value })}
              className="w-[14cqw]"
            />
          ) : (
            <span aria-label={`${label}: ${attributes[key]}`}>{attributes[key]}</span>
          )}
        </div>
      ))}
    </div>
  );
}
