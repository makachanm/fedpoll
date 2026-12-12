const form = document.getElementById("form");
const status = document.getElementById("status");
const popup = document.getElementById("popup");
const count = document.getElementById("count");
const winners = document.getElementById("winners");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const button = form.querySelector("button");

  button.disabled = true;
  status.classList.remove("error");
  status.textContent = "참여자를 불러오는 중";

  try {
    const res = await fetch("/apiv1/poll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: fd.get("url"),
        poll_type: fd.get("poll_type"),
        max_number: Number(fd.get("max_number")),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    status.textContent = "";
    if (!data.polled.length) {
      status.textContent = "참여자가 없습니다";
      return;
    }

    count.textContent = `참여자 ${data.candidate_nums}명 중 ${data.polled.length}명`;
    winners.replaceChildren(...data.polled.map((handle) => {
      const li = document.createElement("li");
      li.textContent = handle;
      return li;
    }));
    popup.showModal();
  } catch (err) {
    status.textContent = err.message;
    status.classList.add("error");
  } finally {
    button.disabled = false;
  }
});

popup.addEventListener("click", (e) => {
  if (e.target === popup) popup.close();
});
