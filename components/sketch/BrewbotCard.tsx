"use client";

import { Bot } from "./CoffeeBot";
import s from "./coffee.module.css";

/** Contact page: Brewbot's own section. The button opens the same chat as the walking bot. */
export function BrewbotCard() {
  return (
    <div className={s.card}>
      <div className={s.cardBot} aria-hidden="true">
        <Bot />
      </div>
      <div className={s.cardBody}>
        <span className={s.cardKicker}>Brewbot · coffee with Vishnu</span>
        <h2 className={s.cardTitle}>Rather talk it over?</h2>
        <p className={s.cardText}>
          Say hi to Brewbot. It asks a few easy questions and sets up a 1:1 with me. Founders, hiring teams, fellow
          designers and the simply curious are all welcome.
        </p>
        <ul className={s.cardList}>
          <li><span aria-hidden="true">▸</span> Video, phone, or a real cup in person</li>
          <li><span aria-hidden="true">▸</span> Pick a time that suits you, wherever you are</li>
          <li><span aria-hidden="true">▸</span> Takes about a minute. I confirm by email</li>
        </ul>
        <button type="button" className={s.cardButton} onClick={() => window.dispatchEvent(new Event("open-coffee"))}>
          Talk with me <span aria-hidden="true">☕</span>
        </button>
      </div>
    </div>
  );
}

/** A Brewbot call-to-action. When it scrolls into view, the walking Brewbot jumps up and dances on it. */
export function BrewbotButton({ label = "Talk with me", icon = "☕" }: { label?: string; icon?: string }) {
  return (
    <button type="button" className={s.perchButton} data-brewbot-perch onClick={() => window.dispatchEvent(new Event("open-coffee"))}>
      {label} <span aria-hidden="true">{icon}</span>
    </button>
  );
}
