import { useState, Fragment, type ReactNode } from "react";
import "./App.css";

const BASE = import.meta.env.BASE_URL;
const img = (name: string) => `${BASE}images/${name}`;
const icon = (name: string) => `${BASE}icons/${name}`;

type SlotKey = "hat" | "top" | "bottom" | "shoes" | "acc1" | "acc2";
type ItemType = "hat" | "top" | "bottom" | "shoes" | "accessory";

type EquipSlot = {
  key: SlotKey;
  accepts: ItemType;
  label: string;
};

type Item = {
  id: string;
  type: ItemType;
  label: string;
  renderIcon: (variant: "inventory" | "slot" | "character") => ReactNode;
};

const LEFT_SLOTS: EquipSlot[] = [
  { key: "hat", accepts: "hat", label: "Hat" },
  { key: "top", accepts: "top", label: "Top" },
  { key: "bottom", accepts: "bottom", label: "Bottom" },
  { key: "shoes", accepts: "shoes", label: "Shoes" },
];

const RIGHT_SLOTS: EquipSlot[] = [
  { key: "acc1", accepts: "accessory", label: "Accessory 1" },
  { key: "acc2", accepts: "accessory", label: "Accessory 2" },
];

const ALL_SLOTS: EquipSlot[] = [...LEFT_SLOTS, ...RIGHT_SLOTS];

const ITEMS: Item[] = [
  {
    id: "tshirt",
    type: "top",
    label: "T-shirt",
    renderIcon: (variant) => {
      if (variant === "character") {
        return <img src={img("tshirt.png")} alt="" className="pixel-icon character-top" />;
      }
      return <img src={img("tshirt.png")} alt="" className="pixel-icon equip-icon" />;
    },
  },
  {
    id: "headphone",
    type: "accessory",
    label: "Headphones",
    renderIcon: (variant) => {
      if (variant === "character") {
        return (
          <img
            src={icon("headphone.svg")}
            alt=""
            className="character-acc character-acc--head"
            style={{ width: 102, height: 102 }}
          />
        );
      }
      return <img src={icon("headphone.svg")} alt="" className="equip-icon" />;
    },
  },
  {
    id: "coffee",
    type: "accessory",
    label: "Coffee",
    renderIcon: (variant) => {
      if (variant === "character") {
        return (
          <img
            src={icon("coffee.svg")}
            alt=""
            className="character-acc character-acc--bottom-right"
            style={{ width: 40, height: 40 }}
          />
        );
      }
      return <img src={icon("coffee.svg")} alt="" className="equip-icon" />;
    },
  },
];

const INVENTORY_SIZE = 30;

type Stat = {
  key: string;
  value: number;
  icon: ReactNode;
};

const STATS: Stat[] = [
  { key: "sleep", value: 15, icon: <img src={icon("sleep.svg")} alt="" /> },
  { key: "headphone", value: 7, icon: <img src={icon("headphone.svg")} alt="" /> },
  { key: "coffee", value: 2, icon: <img src={icon("coffee.svg")} alt="" /> },
  { key: "earth", value: 0, icon: <img src={icon("earth.svg")} alt="" /> },
];

function App() {
  const [equipped, setEquipped] = useState<Record<SlotKey, string | null>>({
    hat: null,
    top: "tshirt",
    bottom: null,
    shoes: null,
    acc1: "headphone",
    acc2: null,
  });

  const equippedIds = new Set(
    Object.values(equipped).filter((v): v is string => v != null)
  );
  const inventoryItems = ITEMS.filter((item) => !equippedIds.has(item.id));

  const itemOf = (id: string | null) =>
    id ? ITEMS.find((i) => i.id === id) ?? null : null;

  const equipItem = (item: Item) => {
    const candidates = ALL_SLOTS.filter((s) => s.accepts === item.type);
    if (candidates.length === 0) return;
    const emptySlot = candidates.find((s) => equipped[s.key] === null);
    const target = emptySlot ?? candidates[0];
    setEquipped((prev) => ({ ...prev, [target.key]: item.id }));
  };

  const unequipSlot = (key: SlotKey) => {
    setEquipped((prev) => ({ ...prev, [key]: null }));
  };

  const characterTop = itemOf(equipped.top);
  const characterAccs = [equipped.acc1, equipped.acc2]
    .map((id) => itemOf(id))
    .filter((it): it is Item => it !== null);

  const renderSlot = (slot: EquipSlot) => {
    const item = itemOf(equipped[slot.key]);
    return (
      <button
        type="button"
        key={slot.key}
        className={`equip-slot${item ? " is-active" : ""}`}
        onClick={() => {
          if (item) unequipSlot(slot.key);
        }}
        aria-label={slot.label}
        aria-pressed={!!item}
      >
        {item && item.renderIcon("slot")}
      </button>
    );
  };

  return (
    <div className="screen">
      <header className="topbar">
        <button type="button" className="back-btn">{"< back"}</button>
        <button type="button" className="help-btn" aria-label="도움말">
          <img src={icon("question_mark.png")} alt="" className="pixel-icon" />
        </button>
      </header>

      <div className="frame-wrap">
      <section className="frame">
        <div className="stat-bar">
          {STATS.map((s) => (
            <div className="stat-cell" key={s.key}>
              <span className="stat-icon">{s.icon}</span>
              <span className="stat-value">{s.value}</span>
            </div>
          ))}
        </div>

        <div className="character-row">
          <div className="equip-col">{LEFT_SLOTS.map(renderSlot)}</div>

          <div className="character-col">
            <div className="character-wrap">
              <img src={img("character.png")} alt="character" className="pixel-icon character" />
              {characterTop && characterTop.renderIcon("character")}
              {characterAccs.map((acc) => (
                <Fragment key={acc.id}>{acc.renderIcon("character")}</Fragment>
              ))}
            </div>
            <p className="date-label">MAY 16</p>
          </div>

          <div className="equip-col">{RIGHT_SLOTS.map(renderSlot)}</div>
        </div>

        <div className="inventory-grid">
          {Array.from({ length: INVENTORY_SIZE }, (_, i) => {
            if (i < inventoryItems.length) {
              const item = inventoryItems[i];
              return (
                <button
                  type="button"
                  key={item.id}
                  className="inv-cell is-filled"
                  onClick={() => equipItem(item)}
                  aria-label={item.label}
                >
                  {item.renderIcon("inventory")}
                </button>
              );
            }
            if (i === inventoryItems.length) {
              return (
                <button
                  type="button"
                  className="inv-cell is-plus"
                  key="plus"
                  aria-label="추가"
                >
                  <span className="plus-text">+</span>
                </button>
              );
            }
            return <div className="inv-cell is-empty" key={`empty-${i}`} />;
          })}
        </div>
      </section>
      </div>

      <button type="button" className="share-btn">
        {/* TODO: public/images/share-deco.png 추가 시 활성화 (Figma 102:396 New Piskel-2.png) */}
        <span className="share-deco" aria-hidden="true" />
        <span className="share-label">SHARE</span>
        <img src={icon("share.svg")} alt="" className="share-arrow" />
      </button>
    </div>
  );
}

export default App;
