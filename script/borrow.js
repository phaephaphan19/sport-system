document.addEventListener("DOMContentLoaded", function () {

    const borrowForm = document.getElementById("borrowForm");
    const borrowUser = document.getElementById("borrowUser");
    const borrowQty = document.getElementById("borrowQty");
    const borrowEquipment = document.getElementById("borrowEquipment");

    /* ================= โหลดอุปกรณ์เข้า select ================= */

    function loadBorrowEquipment() {
        if (!borrowEquipment) return;

        fetch("/sport_system/php/equipment.php?action=list_equipment")
            .then(res => res.json())
            .then(items => {

                borrowEquipment.innerHTML = `
                <option value="">-- เลือกอุปกรณ์ --</option>
                `;

                items.forEach(item => {
                    borrowEquipment.innerHTML += `
                        <option value="${item.id}">
                            ${item.equipment_name} (คงเหลือ ${item.available})
                        </option>
                    `;
                });
            });
    }

    /* ================= โหลดรายการที่กำลังยืม ================= */

    function loadBorrowTable() {
        const borrowTable = document.getElementById("borrowTable");
        if (!borrowTable) return;

        fetch("/sport_system/php/borrow.php?action=list_borrowed")
            .then(res => res.json())
            .then(rows => {

                borrowTable.innerHTML = "";

                rows.forEach(row => {
                    borrowTable.innerHTML += `
                        <tr>
                            <td>${row.username}</td>
                            <td>${row.equipment_name}</td>
                            <td>${row.qty}</td>
                            <td>${row.borrow_date}</td>
                            <td>
                                <button onclick="returnEquipment(${row.id})">
                                    🔁 คืนอุปกรณ์
                                </button>
                            </td>
                        </tr>
                    `;
                });
            });
    }

    /* ================= ทำให้เรียกจาก HTML ได้ ================= */

    window.returnEquipment = function (borrow_id) {

        if (!confirm("ยืนยันการคืนอุปกรณ์?")) return;

        let formData = new FormData();
        formData.append("borrow_id", borrow_id);

        fetch("/sport_system/php/borrow.php?action=return_equipment", {
            method: "POST",
            body: formData
        })
            .then(res => res.json())
            .then(result => {
                alert(result.message);

                if (result.status === "success") {
                    loadBorrowTable();
                    loadBorrowEquipment();
                    loadHistoryTable();
                }
            });
    };

    function loadHistoryTable() {
        const historyTable = document.getElementById("historyTable");
        if (!historyTable) return;

        fetch("/sport_system/php/borrow.php?action=list_history")
            .then(res => res.json())
            .then(rows => {

                historyTable.innerHTML = "";

                rows.forEach(row => {
                    historyTable.innerHTML += `
                    <tr>
                        <td>${row.username}</td>
                        <td>${row.equipment_name}</td>
                        <td>${row.qty}</td>
                        <td>${row.borrow_date}</td>
                        <td>${row.return_date ?? '-'}</td>
                        <td>
                            ${row.status === 'borrowed'
                            ? '🟡 กำลังยืม'
                            : '🟢 คืนแล้ว'}
                        </td>
                    </tr>
                `;
                });
            });
    };

    /* ================= โหลดข้อมูลเมื่อเปิดหน้า ================= */

    loadBorrowEquipment();
    loadBorrowTable();
    loadHistoryTable();

    /* ================= บันทึกการยืม ================= */

    if (borrowForm) {
        borrowForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let formData = new FormData();
            formData.append("user_id", borrowUser.value);
            formData.append("equipment_id", borrowEquipment.value);
            formData.append("qty", borrowQty.value);

            fetch("/sport_system/php/borrow.php?action=borrow_equipment", {
                method: "POST",
                body: formData
            })
                .then(res => res.json())
                .then(result => {
                    alert(result.message);

                    if (result.status === "success") {
                        loadBorrowEquipment();
                        loadBorrowTable();
                        loadHistoryTable();
                    }
                });
        });
    }

    const resetHistoryBtn = document.getElementById("resetHistoryBtn");

    if (resetHistoryBtn) {
        resetHistoryBtn.addEventListener("click", function () {

            if (!confirm("⚠️ คุณต้องการลบประวัติการยืม–คืนทั้งหมดจริงหรือไม่?")) {
                return;
            }

            fetch("/sport_system/php/borrow.php?action=reset_history", {
                method: "POST"
            })
                .then(res => res.json())
                .then(result => {
                    alert(result.message);

                    if (result.status === "success") {
                        loadBorrowEquipment();
                        loadBorrowTable();
                        loadHistoryTable();
                    }
                });
        });
    }

});
