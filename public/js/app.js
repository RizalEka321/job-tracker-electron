let editId = null;

$("#min-btn").on("click", (e) => {
  e.preventDefault();
  window.api.minimize();
});

$("#close-btn").on("click", (e) => {
  e.preventDefault();
  window.api.close();
});

$(document).ready(async function () {
  const STATUS_MAP = {
    0: "Applied",
    1: "Psikotes",
    2: "Interview",
    3: "Offer",
    4: "Rejected",
  };

  const table = $("#table").DataTable({
    responsive: true,
    paging: true,
    pageLength: 10,
    lengthChange: false,
    searching: false,
    ordering: false,
    info: false,
    autoWidth: false,
    language: {
      paginate: {
        first: '<i class="bx bx-chevrons-left"></i>',
        previous: '<i class="bx bxs-left-arrow-alt"></i>',
        next: '<i class="bx bxs-right-arrow-alt"></i>',
        last: '<i class="bx bx-chevrons-right"></i>',
      },
    },
    columnDefs: [
      {
        targets: 0,
        className: "text-center",
        width: "4%",
        createdCell: (td) => $(td).css("vertical-align", "middle"),
      },
      {
        targets: 1,
        className: "text-center",
        width: "5%",
        orderable: false,
        render: (data, type, row) => {
          const jobId = row[10];
          const link = row[5];

          const linkBtn =
            link && link !== "-"
              ? `
          <button 
            type="button"
            class="btn btn-info btn-link"
            data-link="${link}"
            title="Buka Link">
            <i class="bx bx-link-external"></i>
          </button>
        `
              : `
          <button 
            type="button"
            class="btn btn-secondary" 
            disabled
            title="Link kosong">
            <i class="bx bx-link-external"></i>
          </button>
        `;

          return `
      <div class="btn-group btn-group-sm">
       <button type="button" class="btn btn-danger btn-delete" data-id="${jobId}">
          <i class="bx bx-trash"></i>
        </button>
        <button type="button" class="btn btn-success btn-edit" data-id="${jobId}">
          <i class="bx bxs-edit"></i>
        </button>
        ${linkBtn}
      </div>
    `;
        },
      },
      {
        targets: [2, 3],
        width: "15%",
        createdCell: (td) => $(td).css("vertical-align", "middle"),
      },
      {
        targets: 8,
        createdCell: (td, cellData) => {
          $(td).css("vertical-align", "middle");

          if (cellData === "-") {
            $(td).addClass("text-center text-muted");
          }
        },
      },
      {
        targets: [4],
        className: "text-center",
        createdCell: (td) => $(td).css("vertical-align", "middle"),
      },
      {
        targets: 5,
        visible: false,
        searchable: false,
      },
      {
        targets: 6,
        className: "text-center",
        width: "15%",
        createdCell: (td) => $(td).css("vertical-align", "middle"),
      },
      {
        targets: 7,
        className: "text-center",
        width: "10%",
        createdCell: (td) => $(td).css("vertical-align", "middle"),
      },
      {
        targets: 9,
        className: "text-center",
        width: "8%",
        render: (data, type, row) => {
          const jobId = row[10];
          const currentStatus = Number(data);

          let options = "";
          Object.entries(STATUS_MAP).forEach(([value, label]) => {
            options += `
              <option value="${value}" ${currentStatus === Number(value) ? "selected" : ""}>
                ${label}
              </option>
            `;
          });

          return `
            <select class="status-select status-${currentStatus}" data-id="${jobId}">
              ${options}
            </select>
          `;
        },
      },
    ],
  });

  $("#filter-page").on("change", function () {
    const length = Number($(this).val());
    table.page.len(length).draw(false);
  });

  $("#filter-status").on("change", function () {
    reloadTable();
  });

  $("#cari").on("keyup", function () {
    reloadTable();
  });

  async function reloadTable() {
    const jobs = await window.api.getJobs();

    const statusFilter = Number($("#filter-status").val());
    const keyword = $("#cari").val().toLowerCase();

    table.clear();

    jobs.forEach((job, index) => {
      if (statusFilter !== -1 && Number(job.status) !== statusFilter) return;

      const link = job.link && job.link.trim() !== "" ? job.link : "-";
      const note = job.note && job.note.trim() !== "" ? job.note : "-";

      const text = `
      ${job.company}
      ${job.position}
      ${job.location}
      ${link}
      ${job.via}
      ${note}
    `.toLowerCase();

      if (keyword && !text.includes(keyword)) return;

      table.row.add([index + 1, "", job.company, job.position, job.location, link, job.via, formatTanggalIndo(job.apply_date), note, job.status, job.id]);
    });

    table.draw(false);
  }

  function formatTanggalIndo(dateStr) {
    if (!dateStr) return "-";

    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  await reloadTable();

  $(document).on("change", ".status-select", async function (e) {
    e.preventDefault();
    e.stopPropagation();

    const jobId = $(this).data("id");
    const status = Number($(this).val());

    try {
      await window.api.updateStatus(jobId, status);

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Status berhasil diperbarui",
        timer: 1200,
        showConfirmButton: false,
      });

      reloadTable();
    } catch (err) {
      Swal.fire("Error", "Gagal update status", "error");
    }
  });

  /* ===== ADD / UPDATE ===== */
  $("#form-add").on("submit", async function (e) {
    e.preventDefault();
    e.stopImmediatePropagation();

    const job = {
      company: $("#company").val(),
      position: $("#position").val(),
      location: $("#location").val(),
      link: $("#link").val(),
      via: $("#via").val(),
      apply_date: $("#apply_date").val(),
      status: Number($("#status").val()),
      note: $("#note").val(),
    };

    try {
      $("#modalJob").modal("hide");
      if (editId) {
        await window.api.updateJob(editId, job);

        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Data berhasil diperbarui",
          timer: 1200,
          showConfirmButton: false,
        });
      } else {
        await window.api.addJob(job);

        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Data berhasil ditambahkan",
          timer: 1200,
          showConfirmButton: false,
        });
      }

      this.reset();
      editId = null;
      reloadTable();
    } catch (err) {
      Swal.fire("Error", "Gagal menyimpan data", "error");
    }
  });

  /* ===== ADD BUTTON ===== */
  $("#btn-add").on("click", function (e) {
    e.preventDefault();
    editId = null;

    $("#judul-modal").text("TAMBAH PEKERJAAN");
    $("#form-add")[0].reset();
    $("#modalJob").modal("show");
  });

  /* ===== DELETE ===== */
  $(document).on("click", ".btn-delete", async function () {
    const jobId = $(this).data("id");

    const result = await Swal.fire({
      title: "Yakin?",
      text: "Data yang dihapus tidak bisa dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      await window.api.deleteJob(jobId);

      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Data berhasil dihapus",
        timer: 1200,
        showConfirmButton: false,
      });

      reloadTable();
    } catch (err) {
      Swal.fire("Error", "Gagal menghapus data", "error");
    }
  });

  /* ===== EDIT ===== */
  $(document).on("click", ".btn-edit", async function () {
    editId = $(this).data("id");

    try {
      const job = await window.api.getJobById(editId);

      $("#judul-modal").text("EDIT PEKERJAAN");
      $("#company").val(job.company);
      $("#position").val(job.position);
      $("#location").val(job.location);
      $("#link").val(job.link);
      $("#via").val(job.via);
      $("#apply_date").val(job.apply_date);
      $("#status").val(job.status).trigger("change");
      $("#note").val(job.note);

      $("#modalJob").modal("show");
    } catch (err) {
      Swal.fire("Error", "Gagal mengambil data", "error");
    }
  });

  $(document).on("click", ".btn-link", function () {
    const link = $(this).data("link");

    if (!link || link === "-") return;

    window.api.openExternal(link);
  });
});
