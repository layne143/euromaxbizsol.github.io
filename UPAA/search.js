(function () {
  const SUPABASE_URL = "https://ktrywlfeqerkmvnuhsxt.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JAsr_73BaNl-6ws0H6c_A_gIT9njcg";
  const STATIC_COLUMNS = [
    ["first_name", "First Name"],
    ["last_name", "Last Name"],
    ["filcom_poc_indicator", "FilCom POC Indicator"],
  ];
  const OPTIONAL_COLUMNS = {
    prefix: "Prefix",
    phone: "Phone Number",
    email: "Email",
    city: "City",
    company: "Company",
    position: "Position",
    filipino_community_in_pl_name: "Filipino Community in PL",
    affiliation_group_classification: "Affiliation Group Classification",
  };
  const DATA_COLUMNS = [
    "filcom_poc_indicator",
    "prefix",
    "first_name",
    "last_name",
    "phone",
    "email",
    "city",
    "company",
    "position",
    "filipino_community_in_pl_name",
    "affiliation_group_classification",
  ];
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const searchButton = document.getElementById("search-btn");
  const statusEl = document.getElementById("search-status");
  const container = document.getElementById("results-container");
  const checkboxes = Array.from(document.querySelectorAll('input[type="checkbox"][data-column]'));
  let allRows = [];
  let lastQuery = "";
  let loadError = false;

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function lettersIn(value) {
    return value.match(/\p{L}/gu) || [];
  }

  function visibleColumns() {
    const columns = [...STATIC_COLUMNS];
    for (const box of checkboxes) {
      if (box.checked) columns.push([box.dataset.column, OPTIONAL_COLUMNS[box.dataset.column]]);
    }
    return columns;
  }

  function rowValue(row, column) {
    if (column === "filcom_poc_indicator") return row[column] ? "Yes" : "";
    return row[column] || "";
  }

  function filterRows(query) {
    const words = query.toLocaleLowerCase().split(/\s+/);
    return allRows.filter(function (row) {
      return words.every(function (word) {
        return DATA_COLUMNS.some(function (column) {
          return String(rowValue(row, column)).toLocaleLowerCase().includes(word);
        });
      });
    });
  }

  function render() {
    container.replaceChildren();
    if (!lastQuery) return;

    const rows = filterRows(lastQuery);
    if (!rows.length) {
      setStatus("No matches found. Try refining your search text and try again.", "err");
      return;
    }

    setStatus(rows.length + " record(s) found.", "ok");
    const table = document.createElement("table");
    table.className = "admin-table";
    table.setAttribute("aria-label", "Search results");
    const columns = visibleColumns();
    const headRow = table.createTHead().insertRow();
    for (const [, label] of columns) {
      const th = document.createElement("th");
      th.textContent = label;
      th.scope = "col";
      headRow.appendChild(th);
    }
    const tbody = table.createTBody();
    for (const row of rows) {
      const tr = tbody.insertRow();
      for (const [key, label] of columns) {
        const cell = tr.insertCell();
        cell.dataset.label = label;
        cell.textContent = rowValue(row, key);
      }
    }
    container.appendChild(table);
  }

  async function loadRows() {
    searchButton.disabled = true;
    try {
      const select = DATA_COLUMNS.join(",");
      const response = await fetch(
        SUPABASE_URL + "/rest/v1/embassy_submissions?select=" + select + "&order=created_at.desc",
        { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } }
      );
      if (!response.ok) throw new Error("Directory request returned HTTP " + response.status);
      allRows = await response.json();
      searchButton.disabled = false;
    } catch (error) {
      loadError = true;
      setStatus("Could not load the directory. Please try again later.", "err");
    }
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    container.replaceChildren();
    const query = searchInput.value.trim();
    if (lettersIn(query).length < 2) {
      lastQuery = "";
      setStatus("Enter at least 2 letters to search.", "err");
      return;
    }
    if (loadError) {
      lastQuery = "";
      setStatus("Could not load the directory. Please try again later.", "err");
      return;
    }
    if (searchButton.disabled) {
      lastQuery = "";
      setStatus("The directory is still loading. Please try again in a moment.", "err");
      return;
    }
    lastQuery = query.toLocaleLowerCase();
    render();
    statusEl.tabIndex = -1;
    statusEl.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    statusEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  checkboxes.forEach(function (box) {
    box.addEventListener("change", function () {
      if (lastQuery) render();
    });
  });

  loadRows();
})();
