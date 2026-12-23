import { useState } from "react";
import { studio, studioAddress } from "@/lib/studio";

export default function StudioMap() {
  const [loaded, setLoaded] = useState(false);

  if (!loaded) {
    return (
      <div
        data-map
        className="grid min-h-80 w-full place-items-center bg-[#ebeee5]"
        role="region"
        aria-label="Location map"
      >
        <div className="text-center">
          <p>{studioAddress}.</p>
          <button
            type="button"
            className="focus-mark p-4 text-sm/[1.4] underline"
            onClick={() => setLoaded(true)}
          >
            Load map
          </button>
          <p className="text-xs/[1.4]">The map is loaded from Google Maps.</p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      // The button that had focus is gone, so hand focus to the map it loaded.
      ref={(frame) => frame?.focus()}
      className="h-100 w-full"
      title={`Map to ${studio.street}, ${studio.city}`}
      src={"https://www.google.com/maps?output=embed&q=" + encodeURIComponent(studioAddress)}
      // No allow-popups or allow-top-navigation: links inside the map cannot take the visitor off this site.
      sandbox="allow-scripts allow-same-origin"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
