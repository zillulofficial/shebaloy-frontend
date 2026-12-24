import { mapLink, openingHours, telLink } from "@/src/lib/contact";
import type { Hospital } from "@/src/types/setting.types";

const link = "font-semibold text-primary hover:underline";

/** Address, numbers and hours. Whatever the hospital has not filled in is left out. */
export function ContactFacts({ hospital }: { hospital: Hospital }) {
  const { address, phone, emergencyPhone, email, visitingHours } = hospital;
  const hours = openingHours(hospital);
  const facts: [string, React.ReactNode][] = [
    ["Emergency", emergencyPhone && <a href={telLink(emergencyPhone)} className="text-lg font-bold text-destructive hover:underline">{emergencyPhone}</a>],
    ["Phone", phone && <a href={telLink(phone)} className={link}>{phone}</a>],
    ["Email", email && <a href={`mailto:${email}`} className={link}>{email}</a>],
    ["Address", address && <>{address}<br /><a href={mapLink(address)} target="_blank" rel="noreferrer" className={link}>Open in Google Maps</a></>],
    ["Visiting hours", visitingHours],
  ];
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <dl className="space-y-5">
        {facts.filter(([, value]) => value).map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm text-muted-foreground">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {hours.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm text-muted-foreground">Opening hours</h3>
          <dl className="divide-y">
            {hours.map(([day, text]) => (
              <div key={day} className="flex justify-between gap-4 py-2">
                <dt>{day}</dt>
                <dd className="font-medium tabular-nums">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
