// The Slice & Spice mark: a terracotta stamp with a hand-drawn slice and a sprig of basil.
// Same drawing as public/favicon.svg.
function LogoMark({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#C4552F" />
      <circle
        cx="24"
        cy="24"
        r="23"
        fill="none"
        stroke="#8A361C"
        strokeOpacity=".5"
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="24"
        r="19.2"
        fill="none"
        stroke="#F8F0E3"
        strokeOpacity=".55"
        strokeWidth=".9"
        strokeDasharray="1.6 2.2"
      />

      {/* slice, tip pointing down */}
      <path
        d="M12.5 15.5Q24 9 35.5 15.5L24.6 37.6Q24 38.8 23.4 37.6Z"
        fill="#FBE6B0"
      />
      {/* cheese drip */}
      <path
        d="M17.5 25.2Q17.6 28.4 18.9 28.1Q20 27.8 19.7 26.4"
        fill="#FBE6B0"
      />
      {/* crust */}
      <path
        d="M12.5 15.5Q24 9 35.5 15.5L34 18.6Q24 13.2 14 18.6Z"
        fill="#E3A653"
      />
      <path
        d="M12.5 15.5Q24 9 35.5 15.5L34 18.6Q24 13.2 14 18.6Z"
        fill="none"
        stroke="#2A241E"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 15.5L23.4 37.6Q24 38.8 24.6 37.6L35.5 15.5"
        fill="none"
        stroke="#2A241E"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* pepperoni */}
      <circle cx="21" cy="21.5" r="2.4" fill="#A3260F" />
      <circle cx="27.6" cy="22.6" r="2.1" fill="#A3260F" />
      <circle cx="24.2" cy="29.4" r="1.8" fill="#A3260F" />
      {/* basil */}
      <path
        d="M29.2 27.4Q31.5 25 33.8 26.6Q31.6 29 29.2 27.4Z"
        fill="#56612D"
      />
    </svg>
  );
}

export default LogoMark;
