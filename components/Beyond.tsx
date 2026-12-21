import { beyond } from "@/content/beyond";
import SectionLabel from "./SectionLabel";
import RideLog from "./RideLog";
import PhotoSlot from "./PhotoSlot";
import { photos } from "@/content/photos";
import { snowDays } from "@/content/beyond";
import { withTracks } from "@/lib/tracks";

export default async function Beyond() {
  const days = await withTracks(snowDays);
  return (
    <section id="beyond" className="dark beyond" aria-labelledby="beyond-label">
      <div className="wrap">
        <div className="grid section-head">
          <h2 id="beyond-label" className="h-reset side"><SectionLabel light>5.0 Beyond work</SectionLabel></h2>
          <p className="display-serif head-text wide">{beyond.heading}</p>
        </div>
        <div className="grid sub-section">
          <div className="side">
            <h3 className="h-reset mono-label paper">5.1 Snow · Ride log</h3>
            <p className="note side-note">(8) One day at a time, newest first. Use the arrows or the dates; on a phone, swipe.</p>
          </div>
          <div className="main-col">
            <PhotoSlot photo={photos.mountain} ratio="16 / 9" className="mountain-photo" />
            <RideLog days={days} />
          </div>
        </div>
      </div>
    </section>
  );
}
