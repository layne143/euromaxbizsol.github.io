(function () {
  const SUPABASE_URL = "https://ktrywlfeqerkmvnuhsxt.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JAsr_73BaNl-6ws0H6c_A_gIT9njcg";
  const STATIC_COLUMNS = [["first_name", "First Name"], ["last_name", "Last Name"]];
  const OPTIONAL_COLUMNS = {
    phone: "Phone Number",
    email: "Email",
    city: "City",
    industry: "Industry",
    company: "Company",
    position: "Position",
    affiliation_group: "Affiliation Group",
  };
  const SEARCHABLE = ["first_name", "last_name", ...Object.keys(OPTIONAL_COLUMNS)];
  const searchInput = document.getElementById("search-input");
  const statusEl = document.getElementById("search-status");
  const container = document.getElementById("results-container");
  const checkboxes = Array.from(document.querySelectorAll('input[type="checkbox"][data-column]'));
  let allRows = [];

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function visibleColumns() {
    const columns = [...STATIC_COLUMNS];
    for (const box of checkboxes) {
      if (box.checked) columns.push([box.dataset.column, OPTIONAL_COLUMNS[box.dataset.column]]);
    }
    return columns;
  }

  function filterRows(query) {
    const words = query.split(/\s+/);
    return allRows.filter(function (row) {
      return words.every(function (word) {
        return SEARCHABLE.some(function (column) {
          return (row[column] || "").toLowerCase().includes(word);
        });
      });
    });
  }

  function render() {
    container.innerHTML = "";
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      setStatus("");
      return;
    }
    const rows = filterRows(query);
    if (!rows.length) {
      setStatus("No matching records found.");
      return;
    }
    setStatus(rows.length + " record(s) found.", "ok");
    const columns = visibleColumns();
    const table = document.createElement("table");
    table.className = "admin-table";
    const headRow = table.createTHead().insertRow();
    for (const [, label] of columns) {
      const th = document.createElement("th");
      th.textContent = label;
      headRow.appendChild(th);
    }
    const tbody = table.createTBody();
    for (const row of rows) {
      const tr = tbody.insertRow();
      for (const [key] of columns) tr.insertCell().textContent = row[key] || "";
    }
    container.appendChild(table);
  }

  async function load() {
    try {
      const response = await fetch(SUPABASE_URL + "/rest/v1/embassy_submissions?select=*&order=created_at.desc", {
        headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
      });
      if (!response.ok) {
        setStatus("Could not load the directory. Please try again later.", "err");
        return;
      }
      allRows = await response.json();
      render();
    } catch (err) {
      setStatus("Could not reach the directory service.", "err");
    }
  }

  searchInput.addEventListener("input", render);
  checkboxes.forEach(function (box) { box.addEventListener("change", render); });
  load();
})();
