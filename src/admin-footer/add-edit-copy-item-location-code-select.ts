// Limit the `Location Code` field to only valid values, to avoid typos and
// misunderstandings.
// Implements proposal/discussion from our October 2025 board meeting:
// https://docs.google.com/document/d/1C8SA-lwJBuDkQ2UlIHkiWYxPWrXW0P5M628AHb4OMAo
// https://docs.google.com/document/d/16EwArqpL4jVmazed9BBHsQstZOiqqeaNVvaGF30ERoM
// Applies to the "Copy Item" and "Edit Item" pages following discussion in
// December 2026:
// https://sustainablecaphill.slack.com/archives/C09SNCUU01H/p1796507895076639

const validLocationCodes: Record<string, string[]> = {
  "Inventory Room": [
    "A",
    "B Floor",
    "B1",
    "B2",
    "C Floor",
    "C1",
    "C2",
    "C3",
    "D Floor",
    "D1",
    "D2",
    "D3",
    "D4",
    "D5",
    "E Floor",
    "E1",
    "E2",
    "E3",
    "E4",
    "F Floor",
    "F1",
    "F2",
    "F3",
    "F4",
    "F5",
    "G Floor",
    "G1",
    "G2",
    "G3",
    "G4",
    "G5",
    "H Floor",
    "H1",
    "H2",
    // There is no `I` shelf, to avoid confusion with `1`
    "J",
    "K",
    // L is currently used for maintenance. It has 2 shelves.
    // M is currently used for consumables
    // N is currently used for consumables. It has 5 shelves.
    // There is no `O` shelf, to avoid confusion with `0`
    "P",
    "Q Floor",
    "Q1",
    "Q2",
    "Q3",
    "Q4",
    "Q5",
    "Q6",
    "R",
    "S Floor",
    "S1",
    "S2",
    "S3",
    "S4",
    "T",
    "U Floor",
    "U1",
    "U2",
    "U3",
    "U4",
    "V",
  ],
  "Wood Shop": [
    "Shop Wall",
    "Shop Bench",
    "Shop Toolbox",
    "Under Table Saw",
    "Shop Floor",
  ],
  "Craft and Electronics Area": [
    "Mending Shelf",
    "Craft Shelf 1.1",
    "Craft Shelf 1.2",
    "Craft Shelf 1.3",
    "Craft Shelf 1.4",
    "Craft Shelf 1.5",
    "Craft Shelf 1.6",
    "Craft Shelf 2.1",
    "Craft Shelf 2.2",
    "Craft Shelf 2.3",
    "Craft Shelf 2.4",
    "Craft Shelf 2.5",
    "Craft Shelf 2.6",
    "Craft Shelf 2.7",
    "Craft Shelf 2.8",
    "Printer Shelf",
    "Electronics Bench",
    "Electronics Shelf",
    "Bike Area",
  ],
  Other: ["Front Desk Area", "Upstairs"],
};

if (
  window.location.pathname === "/library/orgInventory/create" ||
  /^\/library\/orgInventory\/edit\/\d+$/.test(window.location.pathname) ||
  /^\/library\/orgInventory\/copy\/\d+$/.test(window.location.pathname)
) {
  document.addEventListener("DOMContentLoaded", function () {
    // Hide the "use default" button. Must be iterated through since different
    // viewport sizes have different hidden/shown button elements.
    const useDefaultButtons = document.querySelectorAll(
      'button[data-attribute="location_code"]',
    );
    useDefaultButtons.forEach((button) => {
      const buttonContainer = button.parentElement;
      if (buttonContainer) {
        buttonContainer.style.display = "none";
      }
    });

    // Build the `select` element
    const locationCodeSelect = document.createElement("select");
    locationCodeSelect.id = "attribute_location_code";
    locationCodeSelect.name = "attribute_location_code";
    locationCodeSelect.className = "form-control";
    locationCodeSelect.required = true;

    // Add a default option, if in the "Add Item" interface or if the existing
    // location code is not a valid one
    const existingLocationCode = document
      .querySelector<HTMLInputElement>("input#attribute_location_code")
      ?.value.trim();
    if (
      !existingLocationCode ||
      !Object.values(validLocationCodes).some((codes) =>
        codes.includes(existingLocationCode),
      )
    ) {
      const defaultOption = document.createElement("option");

      defaultOption.value = existingLocationCode ?? "";
      defaultOption.text = existingLocationCode ?? "";

      if (!existingLocationCode) {
        defaultOption.disabled = true;
      }

      defaultOption.selected = true;
      locationCodeSelect.appendChild(defaultOption);
    }

    // Populate the select element with all valid location codes
    for (const [area, locations] of Object.entries(validLocationCodes)) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = area;

      locations.forEach((location) => {
        const option = document.createElement("option");
        option.value = location;
        option.text = location;

        if (location === existingLocationCode) {
          option.selected = true;
        }

        optgroup.appendChild(option);
      });

      locationCodeSelect.appendChild(optgroup);
    }

    // Replace the text input field for location code
    const locationCodeTextInput = document.querySelector(
      "input#attribute_location_code",
    );
    const locationCodeContainer = locationCodeTextInput?.parentElement;
    if (!locationCodeContainer) return;
    locationCodeTextInput.remove();
    locationCodeContainer.appendChild(locationCodeSelect);

    // Make the `select`'s value actually get submitted by MyTurn's custom form
    // logic. In order to "read" a `select` value upon submit, the
    // `data-attribute-type` has to be changed from `Single-line` (ie, "parse
    // this text field") to `Maintenance Plan` (Maintenance Plan being one of
    // the two other `select` fields in this page's form). This is frustrating
    // – and probably fragile! – but it's the best workaround that I was able
    // to find.
    const rowContainer = locationCodeContainer.closest("div.row-location_code");
    if (!rowContainer) return;
    rowContainer.setAttribute("data-attribute-type", "Maintenance Plan");
  });
}
