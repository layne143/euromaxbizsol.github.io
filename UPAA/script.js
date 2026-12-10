(function () {
  const SUPABASE_URL = "https://ktrywlfeqerkmvnuhsxt.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JAsr_73BaNl-6ws0H6c_A_gIT9njcg";

  const form = document.getElementById("registration-form");
  const statusEl = document.getElementById("status");
  const submitBtn = document.getElementById("submit-btn");
  const FIELDS = {
    firstName: "first_name",
    lastName: "last_name",
    phone: "phone",
    email: "email",
    city: "city",
    industry: "industry",
    company: "company",
    position: "position",
    affiliationGroup: "affiliation_group",
  };

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const payload = {};
    let hasValue = false;
    for (const [fieldName, column] of Object.entries(FIELDS)) {
      const value = form.elements[fieldName].value.trim().slice(0, 500);
      if (value) {
        payload[column] = value;
        hasValue = true;
      }
    }
    if (!hasValue) {
      setStatus("Please fill in at least one field before submitting.", "err");
      return;
    }
    submitBtn.disabled = true;
    setStatus("Submitting\u2026");
    try {
      const response = await fetch(SUPABASE_URL + "/rest/v1/embassy_submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        form.reset();
        setStatus("Thank you! Your information has been submitted.", "ok");
      } else {
        setStatus("Submission failed. Please try again later.", "err");
      }
    } catch (err) {
      setStatus("Could not reach the submission service. Please try again later.", "err");
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
