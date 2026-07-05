// Off-screen honeypot input. Hidden from real users (visually gone, aria-hidden,
// not tabbable, autocomplete off) but bots that blindly fill every field will
// set it — the API then silently drops those submissions.

export function HoneypotField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="absolute left-[-9999px] top-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label>
        Company
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

export default HoneypotField;
