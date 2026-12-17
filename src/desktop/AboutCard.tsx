import { CARD, NAME, ROLE } from "../content/profile";
import { Avatar, ProfileLinks } from "../apps/WelcomeCenter";

/**
 * The card on the wallpaper (D40): the owner, under every window, at the bottom left of the free area,
 * where the approved board puts it. Plasma has no such widget; it is drawn as a desktop widget would be.
 */
export function AboutCard() {
  return (
    <section className="about-card" aria-label={`About ${NAME}`}>
      <div className="about-card-head">
        <Avatar size={52} />
        <div>
          <h2>{NAME}</h2>
          <p className="soft">{ROLE}</p>
        </div>
      </div>
      <p className="soft">{CARD}</p>
      <ProfileLinks />
    </section>
  );
}
