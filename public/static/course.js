const attendanceForm = document.getElementById("attendance-form");

if (attendanceForm) {
  const counts = document.querySelectorAll("[data-status-count]");
  const updateSummary = () => {
    const selected = attendanceForm.querySelectorAll('.status-options input[type="radio"]:checked');
    counts.forEach((count) => {
      count.textContent = String(Array.from(selected).filter((input) => input.value === count.dataset.statusCount).length);
    });
  };

  attendanceForm.addEventListener("change", (event) => {
    if (event.target.matches('.status-options input[type="radio"]')) updateSummary();
  });
  window.addEventListener("pageshow", updateSummary);
  updateSummary();
}
