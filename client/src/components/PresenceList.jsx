import React from "react";

export default function PresenceList({ clients = [] }) {
  if (!clients.length)
    return <div className="presence-empty">No collaborators online</div>;

  return (
    <div className="presence-list">
      {clients.map((c, i) => {
        const initials = (c.name || c.id)
          .split(" ")
          .map((p) => p[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        return (
          <div key={i} className="presence-avatar glowing">
            {initials}
            <span className="presence-tooltip">{c.name || c.id}</span>
          </div>
        );
      })}
    </div>
  );
}
