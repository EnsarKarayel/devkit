(() => {
  const byId = id => document.getElementById(id);
  const input = byId("string-input"), output = byId("string-result"), status = byId("string-status");
  function reset() { output.value = ""; status.textContent = ""; }
  input.addEventListener("input", reset);
  byId("escape-text").onclick = () => {
    output.value = JSON.stringify(input.value);
    status.textContent = "Escaped as one JSON string.";
  };
  byId("unescape-json").onclick = () => {
    reset();
    try {
      const value = JSON.parse(input.value);
      if (typeof value !== "string") {
        status.textContent = "Valid JSON, but not a string. Select a quoted string value.";
        return;
      }
      output.value = value;
      status.textContent = value === "" ? "Decoded an empty string." : "Decoded one string layer.";
    } catch {
      status.textContent = "Invalid JSON string. Check the outer double quotes and escape sequences.";
    }
  };
})();
