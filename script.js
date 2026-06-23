const form = document.getElementById("feedbackForm");

/* =======================
   SUBMIT FEEDBACK (BOTH ADMIN/STUDENT)
======================= */

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const feedback = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            rating: Number(document.getElementById("rating").value),
            reason: document.getElementById("reason").value,
            message: document.getElementById("message").value
        };

        try {
            await fetch("/feedback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(feedback)
            });

            form.reset();

            // Only admin page refresh
            if (document.getElementById("feedbackList")) {
                loadFeedbacks();
            }

        } catch (err) {
            console.log("Submit error:", err);
        }
    });
}

/* =======================
   ADMIN ONLY SECTION
======================= */

if (document.getElementById("feedbackList")) {

    const feedbackList = document.getElementById("feedbackList");
    const totalCount = document.getElementById("totalCount");
    const avgRating = document.getElementById("avgRating");

    let ratingChartInstance = null;
    let reasonChartInstance = null;

    /* LOAD FEEDBACKS */
    async function loadFeedbacks() {
        try {
            const res = await fetch("/feedback");
            const data = await res.json();

            feedbackList.innerHTML = "";

            // TOTAL COUNT
            totalCount.innerText = data.length;

            // AVERAGE
            let total = 0;
            data.forEach(item => total += Number(item.rating));
            avgRating.innerText = data.length ? (total / data.length).toFixed(1) : 0;

            // LIST
            data.forEach(item => {
                feedbackList.innerHTML += `
                    <div class="feedback-card">
                        <h3>${item.name}</h3>
                        <p>Email: ${item.email}</p>
                        <p><b>Reason:</b> ${item.reason}</p>
                        <p>Rating: ${"⭐".repeat(Number(item.rating))}</p>
                        <p>${item.message}</p>

                        <button class="delete-btn" onclick="deleteFeedback('${item._id}')">
                            Delete
                        </button>
                    </div>
                `;
            });

            drawRatingChart(data);
            drawReasonChart(data);

        } catch (err) {
            console.log("Load error:", err);
        }
    }

    /* DELETE */
    async function deleteFeedback(id) {
        try {
            await fetch(`/feedback/${id}`, { method: "DELETE" });
            loadFeedbacks();
        } catch (err) {
            console.log("Delete error:", err);
        }
    }

    /* RATING CHART (BAR) */
    function drawRatingChart(data) {

        let ratings = [0, 0, 0, 0, 0];

        data.forEach(item => {
            const r = Number(item.rating);
            if (r >= 1 && r <= 5) ratings[r - 1]++;
        });

        const canvas = document.getElementById("ratingChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (ratingChartInstance) ratingChartInstance.destroy();

        ratingChartInstance = new Chart(ctx, {
            type: "bar",
            data: {
                labels: ["1", "2", "3", "4", "5"],
                datasets: [{
                    label: "Ratings",
                    data: ratings,
                    backgroundColor: [
                        "#ef4444",
                        "#f97316",
                        "#eab308",
                        "#22c55e",
                        "#16a34a"
                    ],
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { precision: 0 }
                    }
                }
            }
        });
    }

    /* REASON CHART (PIE) */
    function drawReasonChart(data) {

        let reasons = {
            "Website Bug": 0,
            "UI/UX Issue": 0,
            "Performance Issue": 0,
            "Feature Request": 0,
            "Complaint": 0,
            "General Feedback": 0,
            "Other": 0
        };

        data.forEach(item => {
            const r = item.reason || "Other";
            reasons[r] = (reasons[r] || 0) + 1;
        });

        const canvas = document.getElementById("reasonChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (reasonChartInstance) reasonChartInstance.destroy();

        reasonChartInstance = new Chart(ctx, {
            type: "pie",
            data: {
                labels: Object.keys(reasons),
                datasets: [{
                    data: Object.values(reasons),
                    backgroundColor: [
                        "#ef4444",
                        "#f97316",
                        "#eab308",
                        "#22c55e",
                        "#3b82f6",
                        "#8b5cf6",
                        "#6b7280"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "right"
                    }
                }
            }
        });
    }

    // INIT
    loadFeedbacks();
}