## 2024-05-18 - Missing ARIA Labels on Icon-Only Buttons in WeChat Miniprogram
**Learning:** Found that WeChat Miniprograms icon-only view elements often lack `aria-label` and `role="button"` which decreases screen reader accessibility. Since `<view>` is used rather than `<button>` for many interactive elements, manual addition of ARIA roles and labels is essential.
**Action:** When creating or reviewing icon-only interactive elements using `<view>`, make sure to add `role="button"` and an appropriate `aria-label` text, fetching it from the i18n store when possible.
