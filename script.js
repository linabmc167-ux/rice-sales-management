// រង់ចាំរូបភាពទាំងអស់ក្នុងវិក្កយបត្រផ្ទុករួច មុន Export/Print
async function waitForInvoiceImages(root) {
  if (!root) return;
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (img.complete && img.naturalWidth > 0) {
        if (img.decode) {
          try {
            await img.decode();
          } catch (_) {}
        }
        return;
      }
      await new Promise((resolve) => {
        const done = () => {
          img.removeEventListener("load", done);
          img.removeEventListener("error", done);
          resolve();
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
      if (img.decode && img.naturalWidth > 0) {
        try {
          await img.decode();
        } catch (_) {}
      }
    }),
  );
}

// កូដសម្រាប់មុខងារថតរូបភាព -->
function saveAsImage() {
  // ចាប់យកក្រដាសវិក្កយបត្រ id="invMainPage" ដោយផ្ទាល់
  const receiptElement = document.getElementById("invMainPage");
  const btn = document.getElementById("btnSaveImg");
  const btnText = btn.querySelector("span");

  if (typeof html2canvas === "undefined") {
    alert("សូមពិនិត្យអ៊ីនធឺណិត ឬតំណភ្ជាប់ html2canvas ឡើងវិញ!");
    return;
  }

  // ប្តូរអក្សរលើប៊ូតុងពេលកំពុងដំណើរការ
  const originalText = btnText.innerText;
  btnText.innerText = "កំពុងបង្កើតរូបភាព...";
  btn.disabled = true;

  waitForInvoiceImages(receiptElement)
    .then(() =>
      html2canvas(receiptElement, {
        scale: 2, // កម្រិតច្បាស់ HD
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      }),
    )
    .then((canvas) => {
      const link = document.createElement("a");
      const now = new Date();
      const localDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");
      const record = records.find(
        (x) => String(x.id) === String(lastInvoiceId),
      );
      const dateStr = record && record.date ? record.date : localDate;

      link.download = `វិក្កយបត្រលក់ស្រូវ-${dateStr}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      // ត្រឡប់អក្សរលើប៊ូតុងមកធម្មតាវិញ
      btnText.innerText = originalText;
      btn.disabled = false;
    })
    .catch((err) => {
      console.error(err);
      alert(
        "មានបញ្ហាក្នុងការទាញយករូបភាព! សូមប្រើប៊ូតុង បោះពុម្ព / PDF ជំនួសវិញ។",
      );
      btnText.innerText = originalText;
      btn.disabled = false;
    });
}

// កូដសម្រាប់មុខងារបោះពុម្ព PDF -->
async function saveAsPDF() {
  const element = document.getElementById("invMainPage");
  const btn = document.getElementById("btnPrintInv");
  const btnText = btn ? btn.querySelector("span") : null;

  if (
    typeof html2canvas === "undefined" ||
    typeof window.jspdf === "undefined"
  ) {
    alert("សូមពិនិត្យអ៊ីនធឺណិត ឬឯកសារ html2canvas / jspdf ឡើងវិញ!");
    return;
  }

  const originalText = btnText ? btnText.innerText : "";
  if (btnText) btnText.innerText = "កំពុងបង្កើត PDF...";
  if (btn) btn.disabled = true;

  try {
    await waitForInvoiceImages(element);
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF("p", "mm", "a5");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 4;
    let imgWidth = pageWidth - margin * 2;
    let imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight > pageHeight - margin * 2) {
      imgHeight = pageHeight - margin * 2;
      imgWidth = (canvas.width * imgHeight) / canvas.height;
    }

    const x = (pageWidth - imgWidth) / 2;
    const y = (pageHeight - imgHeight) / 2;

    const now = new Date();
    const localDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
    const record = records.find((x) => String(x.id) === String(lastInvoiceId));
    const dateStr = record && record.date ? record.date : localDate;

    pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
    pdf.save(`វិក្កយបត្រលក់ស្រូវ-${dateStr}.pdf`);
  } catch (err) {
    console.error(err);
    alert("មានបញ្ហាក្នុងការបង្កើតឯកសារ PDF! សូមសាកល្បងម្តងទៀត។");
  } finally {
    if (btnText) btnText.innerText = originalText;
    if (btn) btn.disabled = false;
  }
}

// កូដសម្រាប់មុខងារបោះពុម្ព PDF -->
("use strict");

// Sidebar navigation: jump to existing sections without changing the calculation or storage workflow.
(function initSidebarNavigation() {
  const nav = document.getElementById("sideNav");
  if (!nav) return;
  const links = [...nav.querySelectorAll("a[data-target]")];
  links.forEach((link) => {
    if (!link.title) link.title = link.textContent.trim();
  });
  links.forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = document.getElementById(link.dataset.target);
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
      links.forEach((a) => a.classList.toggle("active", a === link));
    }),
  );
  const sections = [
    "sale-info",
    "weight-section",
    "price-section",
    "harvest-section",
    "expense-section",
    "dashboard",
    "history-section",
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        links.forEach((a) => {
          if (
            a.dataset.target === id ||
            (id === "dashboard" && a.textContent.includes("លទ្ធផល"))
          )
            a.classList.toggle(
              "active",
              a.dataset.target === id || a.textContent.includes("លទ្ធផល"),
            );
          else if (a.dataset.target === id) a.classList.add("active");
        });
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: [0, 0.1, 0.3],
      },
    );
    sections.forEach((section) => observer.observe(section));
  }
})();

//​​ មុខងារសម្រាប់ Sidebar ដែលឆ្លើយតបនឹងទំហំអេក្រង់ (Responsive)
(function initResponsiveSidebar() {
  const layout = document.getElementById("appLayout");
  const desktopBtn = document.getElementById("sidebarToggle");
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const backdrop = document.getElementById("sidebarBackdrop");
  const nav = document.getElementById("sideNav");
  if (!layout || !desktopBtn || !mobileBtn || !backdrop) return;
  const mobileQuery = window.matchMedia("(max-width: 680px)");
  const closeMobile = () => {
    layout.classList.remove("mobile-open");
    mobileBtn.setAttribute("aria-expanded", "false");
    mobileBtn.textContent = "☰";
  };
  desktopBtn.addEventListener("click", () => {
    if (mobileQuery.matches) return;
    const collapsed = layout.classList.toggle("is-collapsed");
    desktopBtn.textContent = collapsed ? "›" : "‹";
    desktopBtn.setAttribute(
      "aria-label",
      collapsed ? "ពង្រីកម៉ឺនុយ" : "បង្រួមម៉ឺនុយ",
    );
  });
  mobileBtn.addEventListener("click", () => {
    const opened = layout.classList.toggle("mobile-open");
    mobileBtn.setAttribute("aria-expanded", String(opened));
    mobileBtn.textContent = opened ? "×" : "☰";
  });
  backdrop.addEventListener("click", closeMobile);
  if (nav)
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMobile();
    });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobile();
  });
  const syncMode = () => {
    closeMobile();
    if (mobileQuery.matches) {
      layout.classList.remove("is-collapsed");
      desktopBtn.textContent = "‹";
    }
  };
  if (mobileQuery.addEventListener)
    mobileQuery.addEventListener("change", syncMode);
  else mobileQuery.addListener(syncMode);
})();

// v19: auto-focus on the first input field when the page loads.
const STORAGE_KEY = "riceSalesDB_v9";
// Preserve the existing database key for compatibility.
const PROFILE_KEY = "riceFarmerProfile";
let records = [];
let bagWeights = [];
let editingId = null;
let harvestManualOverride = false;
let lastInvoiceId = null;

const $ = (id) => document.getElementById(id);
const number = (value) => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};
const money = (value) => Math.round(number(value)).toLocaleString("en-US");
const formatWeight = (value) =>
  number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });

const safeText = (value) => String(value ?? "");
const escapeCSV = (value) => {
  let s = safeText(value);
  // Mitigate spreadsheet formula injection for text cells.
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""').replace(/\r?\n/g, " ") + '"';
};
const makeId = () =>
  window.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : "rice-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);

function setTodayDate() {
  const d = new Date();
  $("saleDate").value = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function getLandValues() {
  return {
    ha: number($("landHa").value),
    rai: number($("landRai").value),
    are: number($("landAre").value),
  };
}
function getTotalHectares() {
  const { ha, rai, are } = getLandValues();
  const total = ha + rai * 0.16 + are / 100;
  $("landConvertHint").textContent =
    `សរុបផ្ទៃដី៖ ${total.toFixed(2)} ហិកតា (${(total * 6.25).toFixed(2)} រ៉ៃ | ${(total * 100).toFixed(2)} អា)`;
  return total;
}
function formatLandDisplay(ha, rai, are, total) {
  const parts = [];
  if (ha > 0) parts.push(`${ha} ហ.ត`);
  if (rai > 0) parts.push(`${rai} រ៉ៃ`);
  if (are > 0) parts.push(`${are} អា`);
  return parts.length
    ? `${parts.join(" ")} (${total.toFixed(2)} ហ.ត)`
    : "0 ហិកតា";
}
function setProfileFromForm() {
  try {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        name: $("farmerName").value.trim(),
        phone: $("farmerPhone").value.trim(),
      }),
    );
  } catch (err) {
    console.error("Profile save failed:", err);
  }
}

//ដើម្បីធ្វើឱ្យទិន្នន័យចាស់ៗមានទ្រង់ទ្រាយស្របតាមកំណែថ្មី។
function normalizeRecord(r, index = 0) {
  if (!r || typeof r !== "object" || Array.isArray(r))
    throw new Error("Invalid record at index " + index);
  const gross = number(r.grossWeight ?? r.gross);
  const bags = number(r.bagCount);
  const tare = number(r.weightPerBag);
  const percent = Math.min(100, Math.max(0, number(r.deductPercent)));
  const bagDeduct = bags * tare;
  const moistDeduct = Math.max(0, gross - bagDeduct) * (percent / 100);
  const derivedNet = Math.max(0, gross - bagDeduct - moistDeduct);
  const net = r.netWeight == null ? derivedNet : number(r.netWeight);
  const pricePerKg = number(
    r.pricePerKg ??
      (r.priceUnit === "ton" ? number(r.priceInput) / 1000 : r.priceInput),
  );
  const harvest = number(r.harvestCost);
  const fertilizer = number(r.fertilizerCost);
  const transport = number(r.transportCost);
  const other = number(r.otherCost);
  const expenses = number(
    r.totalExp ?? harvest + fertilizer + transport + other,
  );
  const grossKHR = number(r.grossKHR ?? net * pricePerKg);
  const netKHR = number(r.netKHR ?? grossKHR - expenses);
  const exRate = number(r.exRate) || 4100;
  const landHa = number(r.landHa),
    landRai = number(r.landRai),
    landAre = number(r.landAre);
  const landArea =
    number(r.landArea) || landHa + landRai * 0.16 + landAre / 100;
  const bagList = Array.isArray(r.bagWeights)
    ? r.bagWeights.map(number).filter((x) => Number.isFinite(x) && x > 0)
    : [];
  return {
    ...r,
    id:
      r.id ??
      `legacy-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    farmerName: r.farmerName ?? "មិនបញ្ជាក់",
    farmerPhone: r.farmerPhone ?? "-",
    date: r.date ?? "",
    buyer: r.buyer ?? "មិនបញ្ជាក់",
    riceType: r.riceType ?? "ស្រូវផ្សេងៗ",
    landHa,
    landRai,
    landAre,
    landArea,
    landUnit: r.landUnit ?? "hectare",
    landText:
      r.landText ??
      (landHa || landRai || landAre
        ? formatLandDisplay(landHa, landRai, landAre, landArea)
        : "0 ហិកតា"),
    bagWeights: bagList,
    grossWeight: gross,
    bagCount: bags,
    weightPerBag: tare,
    deductPercent: percent,
    totalDeduct: number(r.totalDeduct ?? bagDeduct + moistDeduct),
    netWeight: net,
    priceInput: number(
      r.priceInput ?? (r.priceUnit === "ton" ? pricePerKg * 1000 : pricePerKg),
    ),
    priceUnit: r.priceUnit ?? "kg",
    pricePerKg,
    exRate,
    harvestRatePerHa: number(r.harvestRatePerHa),
    harvestCost: harvest,
    fertilizerCost: fertilizer,
    transportCost: transport,
    otherCost: other,
    totalExp: expenses,
    grossKHR,
    netKHR,
    netUSD: number(r.netUSD ?? netKHR / exRate),
  };
}

// កូដសម្រាប់ផ្លាស់ប្ដូរទិន្នន័យពី localStorage
function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed))
      throw new Error("Saved records format is invalid");
    records = parsed.map(normalizeRecord);
  } catch (err) {
    console.error("Could not load saved records:", err);
    records = [];
    alert(
      "មានបញ្ហាក្នុងការអានទិន្នន័យដែលបានរក្សាទុក។ សូមពិនិត្យ Console និងកុំសរសេរជាន់លើទិន្នន័យចាស់ មុនពេល Backup។",
    );
  }
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
    if (p.name) $("farmerName").value = p.name;
    if (p.phone) $("farmerPhone").value = p.phone;
  } catch (err) {
    console.warn("Could not load farmer profile:", err);
  }
}

// កូដសម្រាប់រក្សាទិន្នន័យទៅ localStorage
function persistRecords(nextRecords = records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords));
    records = nextRecords;
    setProfileFromForm();
    return true;
  } catch (err) {
    console.error("Storage save failed:", err);
    alert(
      "មិនអាចរក្សាទុកទិន្នន័យបានទេ។ Storage អាចពេញ ឬ Browser មិនអនុញ្ញាត។ សូមទាញយក Backup។",
    );
    return false;
  }
}

// កូដសម្រាប់បង្ហាញបញ្ជីទម្ងន់បាវ (បង្កើនល្បឿនខ្ពស់ជាមួយ DocumentFragment និង Event Delegation)
function renderBagList() {
  const box = $("bagListContainer");
  if (!box) return;

  // ភ្ជាប់ Event Listener តែ ១ ដងគត់លើប្រអប់ធំ (ជំនួសឱ្យការបង្កើតលើប៊ូតុង × រាប់រយដង)
  if (!box.dataset.delegated) {
    box.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-index]");
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      if (Number.isInteger(idx)) {
        bagWeights.splice(idx, 1);
        syncBagsToForm();
      }
    });
    box.dataset.delegated = "true";
  }

  // បង្កើតធាតុទាំងអស់ក្នុងអង្គចងចាំ (DocumentFragment) សិន រួចបញ្ចូលទៅអេក្រង់តែ ១ ដងគត់
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < bagWeights.length; i++) {
    const tag = document.createElement("span");
    tag.className = "bag-tag";

    const numSpan = document.createElement("span");
    numSpan.className = "bag-num";
    numSpan.textContent = `បាវទី ${i + 1}:`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.dataset.index = i;
    remove.setAttribute("aria-label", `លុបបាវទី ${i + 1}`);

    tag.append(numSpan, ` ${bagWeights[i]} គ.ក្រ. `, remove);
    fragment.append(tag);
  }

  box.replaceChildren(fragment);
}

// កូដសម្រាប់បញ្ចូលទម្ងន់បាវទៅក្នុងទម្រង់
function syncBagsToForm() {
  const total = bagWeights.reduce((sum, w) => sum + w, 0);
  // បង្ហាញជាលេខគត់បើគ្មានក្បៀស (ឧ. 2219 ជំនួសឱ្យ 2219.00)
  $("grossWeight").value = Number.isInteger(total)
    ? String(total)
    : total.toFixed(2);
  $("bagCount").value = String(bagWeights.length);
  renderBagList();
  calculate();
}

// កូដសម្រាប់បន្ថែមទម្ងន់បាវថ្មី (ដើរលឿនរលូន មិនអាក់ពេលវាយលេខជាប់ៗគ្នា)
let bagSyncTimer = null;

function addBag() {
  const input = $("singleBagWeight");
  const w = number(input.value);
  if (!Number.isFinite(w) || w <= 0) {
    alert("សូមបញ្ចូលទម្ងន់បាវដែលធំជាង 0។");
    return;
  }

  bagWeights.push(w);
  input.value = "";
  input.focus();

  // បង្ហាញបញ្ជីបាវភ្លាមៗនៅ Frame បន្ទាប់ ដើម្បីកុំឱ្យក្តារចុចគាំង
  requestAnimationFrame(() => {
    if (typeof renderBagList === "function") {
      renderBagList();
    }
  });

  // ពន្យារពេលគណនាប្រាក់សរុប និងរក្សាទុកទិន្នន័យ 0.12 វិនាទី ពេលវាយបាវចូលលឿនៗជាប់គ្នា
  clearTimeout(bagSyncTimer);
  bagSyncTimer = setTimeout(() => {
    syncBagsToForm();
  }, 120);
}

// កូដសម្រាប់សម្អាតបញ្ជីទម្ងន់បាវ
function clearBags() {
  if (
    bagWeights.length &&
    !confirm("តើអ្នកចង់សម្អាតបញ្ជីទម្ងន់បាវទាំងអស់មែនទេ?")
  )
    return;

  clearTimeout(bagSyncTimer);
  bagWeights = [];
  $("grossWeight").value = "0";
  $("bagCount").value = "0";
  renderBagList();
  calculate();
}

// កូដសម្រាប់បង្ហាញអត្រាឈ្នួលច្រូតក្នុងមួយហិកតា
function updateHarvestHint() {
  const rate = number($("harvestRatePerHa").value);
  $("harvestRateHint").textContent =
    `១ អា = ${(rate / 100).toLocaleString("en-US")} ៛ | ១ រ៉ៃ = ${(rate * 0.16).toLocaleString("en-US")} ៛`;
}
// កូដសម្រាប់បង្ហាញថ្លៃច្រូតសរុប
function updateHarvestFromRate() {
  const hectares = getTotalHectares();
  updateHarvestHint();
  if (!harvestManualOverride)
    $("totalHarvestCost").value = String(
      Math.round(hectares * number($("harvestRatePerHa").value)),
    );
  calculate();
}

// កូដសម្រាប់គណនាលទ្ធផល
function calculate() {
  const hectares = getTotalHectares();
  const gross = number($("grossWeight").value);
  const bags = number($("bagCount").value);
  const tare = number($("weightPerBag").value);
  const percent = number($("deductPercent").value);
  const priceInput = number($("ricePrice").value);
  const priceUnit = $("priceUnit").value;
  const pricePerKg = priceUnit === "ton" ? priceInput / 1000 : priceInput;
  const exRate = number($("exchangeRate").value);
  const harvestCost = number($("totalHarvestCost").value);
  const fertilizerCost = number($("fertilizerCost").value);
  const transportCost = number($("transportCost").value);
  const otherCost = number($("otherCost").value);
  const otherExpensesOnly = fertilizerCost + transportCost + otherCost;
  const totalExp = harvestCost + otherExpensesOnly;
  const bagDeduct = bags * tare;
  const afterBag = gross - bagDeduct;
  const moistDeduct = Math.max(0, afterBag) * (percent / 100);
  const totalDeduct = bagDeduct + moistDeduct;
  const netW = Number(Math.max(0, gross - totalDeduct).toFixed(2));
  const netTon = netW / 1000;
  const yieldPerHa = hectares > 0 ? netW / hectares : 0;
  const grossKHR = Math.round(netW * pricePerKg);
  const netKHR = grossKHR - totalExp;
  const netUSD = exRate > 0 ? netKHR / exRate : 0;

  $("priceConvertHint").textContent =
    priceUnit === "kg"
      ? `ស្មើនឹង៖ ${money(priceInput * 1000)} ៛ / ១ តោន`
      : `ស្មើនឹង៖ ${pricePerKg.toLocaleString("en-US")} ៛ / ១ គីឡូក្រាម`;
  $("resDeductW").textContent = totalDeduct.toFixed(2);
  $("resNetW").textContent = netW.toFixed(2);
  $("resNetTon").textContent = netTon.toFixed(3);
  $("resYield").textContent = money(yieldPerHa);
  $("resGrossKHR").textContent = money(grossKHR);
  $("resHarvestOnlyKHR").textContent = money(harvestCost);
  $("resOtherExpKHR").textContent = money(otherExpensesOnly);
  $("resTotalExpKHR").textContent = money(totalExp);
  $("resNetKHR").textContent = money(netKHR);
  $("resNetUSD").textContent = netUSD.toFixed(2);
  return {
    hectares,
    gross,
    bags,
    tare,
    percent,
    bagDeduct,
    moistDeduct,
    totalDeduct,
    netW,
    netTon,
    yieldPerHa,
    priceInput,
    priceUnit,
    pricePerKg,
    exRate,
    harvestCost,
    harvestRatePerHa: number($("harvestRatePerHa").value),
    fertilizerCost,
    transportCost,
    otherCost,
    otherExpensesOnly,
    totalExp,
    grossKHR,
    netKHR,
    netUSD,
  };
}
// កូដសម្រាប់ផ្ទៀងផ្ទាត់ទម្រង់
function validateForm(c) {
  const numericFields = [
    ["ផ្ទៃដីហិកតា", $("landHa").value, 0],
    ["ផ្ទៃដីរ៉ៃ", $("landRai").value, 0],
    ["ផ្ទៃដីអា", $("landAre").value, 0],
    ["ទម្ងន់សរុប", $("grossWeight").value, 0],
    ["ចំនួនបាវ", $("bagCount").value, 0],
    ["ទម្ងន់ថង់", $("weightPerBag").value, 0],
    ["ភាគរយកាត់", $("deductPercent").value, 0],
    ["តម្លៃស្រូវ", $("ricePrice").value, 0],
    ["អត្រាប្តូរប្រាក់", $("exchangeRate").value, 0],
    ["អត្រាឈ្នួលច្រូតក្នុងមួយហិកតា", $("harvestRatePerHa").value, 0],
    ["ថ្លៃច្រូត", $("totalHarvestCost").value, 0],
    ["ថ្លៃជីនិងថ្នាំ", $("fertilizerCost").value, 0],
    ["ថ្លៃដឹកជញ្ជូន", $("transportCost").value, 0],
    ["ចំណាយផ្សេងៗ", $("otherCost").value, 0],
  ];
  for (const [label, value, min] of numericFields) {
    if (
      value.trim() === "" ||
      !Number.isFinite(Number(value)) ||
      Number(value) < min
    ) {
      alert(`${label} មិនត្រឹមត្រូវទេ។ សូមបញ្ចូលលេខចាប់ពី 0 ឡើងទៅ។`);
      return false;
    }
  }
  if (c.percent > 100) {
    alert("ភាគរយកាត់សំណើម/កខ្វក់ មិនអាចលើស 100% បានទេ។");
    return false;
  }
  if (c.exRate <= 0) {
    alert("អត្រាប្តូរប្រាក់ត្រូវតែធំជាង 0។");
    return false;
  }
  if (!Number.isInteger(c.bags)) {
    alert("ចំនួនបាវត្រូវតែជាចំនួនគត់។");
    return false;
  }
  if (c.bagDeduct > c.gross + 1e-9) {
    alert(
      "ទម្ងន់ថង់សរុបធំជាងទម្ងន់ស្រូវសរុប។ សូមពិនិត្យចំនួនបាវ និងទម្ងន់ថង់។",
    );
    return false;
  }
  if (c.gross <= 0) {
    alert("ទម្ងន់ស្រូវសរុបត្រូវតែធំជាង 0។");
    return false;
  }
  if (c.netW <= 0) {
    alert("ទម្ងន់ស្រូវសុទ្ធត្រូវតែធំជាង 0។");
    return false;
  }
  if (c.priceInput <= 0) {
    alert("សូមបញ្ចូលតម្លៃស្រូវធំជាង 0។");
    return false;
  }
  if (!$("saleDate").value) {
    alert("សូមជ្រើសរើសថ្ងៃខែឆ្នាំលក់។");
    return false;
  }
  return true;
}
// កូដសម្រាប់អានទិន្នន័យពីទម្រង់
function readFormRecord(c, id) {
  const { ha, rai, are } = getLandValues();
  return {
    id,
    farmerName: $("farmerName").value.trim() || "មិនបញ្ជាក់",
    farmerPhone: $("farmerPhone").value.trim() || "-",
    date: $("saleDate").value,
    buyer: $("buyerName").value.trim() || "មិនបញ្ជាក់",
    riceType: $("riceType").value,
    landHa: ha,
    landRai: rai,
    landAre: are,
    landArea: c.hectares,
    landUnit: "hectare",
    landText: formatLandDisplay(ha, rai, are, c.hectares),
    bagWeights: [...bagWeights],
    grossWeight: c.gross,
    bagCount: c.bags,
    weightPerBag: c.tare,
    deductPercent: c.percent,
    totalDeduct: Number(c.totalDeduct.toFixed(2)),
    netWeight: Number(c.netW.toFixed(2)),
    priceInput: c.priceInput,
    priceUnit: c.priceUnit,
    pricePerKg: c.pricePerKg,
    exRate: c.exRate,
    harvestRatePerHa: c.harvestRatePerHa,
    harvestCost: Math.round(c.harvestCost),
    fertilizerCost: Math.round(c.fertilizerCost),
    transportCost: Math.round(c.transportCost),
    otherCost: Math.round(c.otherCost),
    otherExpensesOnly: Math.round(c.otherExpensesOnly),
    totalExp: Math.round(c.totalExp),
    grossKHR: Math.round(c.grossKHR),
    netKHR: Math.round(c.netKHR),
    netUSD: Number(c.netUSD.toFixed(2)),
  };
}
// កូដសម្រាប់សម្អាតទម្រង់
function resetForm() {
  editingId = null;
  bagWeights = [];
  harvestManualOverride = false;
  $("buyerName").value = "";
  $("landHa").value = "0";
  $("landRai").value = "0";
  $("landAre").value = "0";
  $("grossWeight").value = "0";
  $("bagCount").value = "0";
  $("weightPerBag").value = "0";
  $("deductPercent").value = "0";
  $("ricePrice").value = "0";
  $("priceUnit").value = "kg";
  $("exchangeRate").value = "4100";
  $("harvestRatePerHa").value = "0";
  $("totalHarvestCost").value = "0";
  $("fertilizerCost").value = "0";
  $("transportCost").value = "0";
  $("otherCost").value = "0";
  $("singleBagWeight").value = "";
  $("saveBtn").textContent = "💾 រក្សាទុកទិន្នន័យ (Save)";
  $("saveBtn").className = "btn";
  $("cancelEditBtn").style.display = "none";
  renderBagList();
  setTodayDate();
  updateHarvestHint();
  calculate();
}
// កូដសម្រាប់រក្សាទិន្នន័យ
function saveRecord() {
  const c = calculate();
  if (!validateForm(c)) return;
  const wasEditing = editingId !== null;
  const id = wasEditing ? editingId : makeId();
  const rec = readFormRecord(c, id);
  let next;
  if (wasEditing) {
    const index = records.findIndex((r) => String(r.id) === String(editingId));
    if (index < 0) {
      alert("រកមិនឃើញកំណត់ត្រាដែលត្រូវកែទេ។ សូម Refresh ហើយពិនិត្យទិន្នន័យ។");
      return;
    }
    next = [...records];
    next[index] = rec;
  } else next = [rec, ...records];
  if (!persistRecords(next)) return;
  renderTable();
  resetForm();
  alert(
    wasEditing
      ? "បានកែប្រែកំណត់ត្រាដោយជោគជ័យ។"
      : "បានរក្សាទុកទិន្នន័យដោយជោគជ័យ។",
  );
}
// កូដសម្រាប់កែប្រែកំណត់ត្រា
function editRecord(id) {
  const r = records.find((x) => String(x.id) === String(id));
  if (!r) return;
  editingId = r.id;
  const expectedHarvest = Math.round(
    (number(r.landHa) + number(r.landRai) * 0.16 + number(r.landAre) / 100) *
      number(r.harvestRatePerHa),
  );
  harvestManualOverride =
    number(r.harvestRatePerHa) > 0 && number(r.harvestCost) !== expectedHarvest;

  $("farmerName").value = r.farmerName || "";
  $("farmerPhone").value = r.farmerPhone || "";
  $("saleDate").value = r.date || "";
  $("buyerName").value = r.buyer || "";
  $("riceType").value = r.riceType || "ស្រូវផ្សេងៗ";
  $("landHa").value = r.landHa ?? 0;
  $("landRai").value = r.landRai ?? 0;
  $("landAre").value = r.landAre ?? 0;
  $("grossWeight").value = r.grossWeight ?? 0;
  $("bagCount").value = r.bagCount ?? 0;
  $("weightPerBag").value = r.weightPerBag ?? 0;
  $("deductPercent").value = r.deductPercent ?? 0;
  $("ricePrice").value = r.priceInput ?? r.pricePerKg ?? 0;
  $("priceUnit").value = r.priceUnit || "kg";
  $("exchangeRate").value = r.exRate || 4100;
  $("harvestRatePerHa").value = r.harvestRatePerHa ?? 0;
  $("totalHarvestCost").value = r.harvestCost ?? 0;
  $("fertilizerCost").value = r.fertilizerCost ?? 0;
  $("transportCost").value = r.transportCost ?? 0;
  $("otherCost").value = r.otherCost ?? 0;
  bagWeights = Array.isArray(r.bagWeights) ? [...r.bagWeights] : [];
  // Preserve the saved gross weight on edit. The bag list is informational until changed.
  renderBagList();
  updateHarvestHint();
  calculate();
  $("saveBtn").textContent = "💾 រក្សាទុកការកែប្រែ (Update)";
  $("saveBtn").className = "btn btn-orange";
  $("cancelEditBtn").style.display = "inline-block";
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}
function cancelEdit() {
  resetForm();
}
function deleteRecord(id) {
  if (!confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?")) return;
  const next = records.filter((r) => String(r.id) !== String(id));
  if (persistRecords(next)) renderTable();
}
// កូដសម្រាប់ស្វែងរក និងតម្រៀបកំណត់ត្រា

function getFilteredRecords() {
  const term = $("searchBuyer").value.toLowerCase().trim();
  const rice = $("filterRiceType").value;
  const sort = $("sortOrder").value;

  const filtered = [];

  for (const r of records) {
    // Filter rice type first
    if (rice && r.riceType !== rice) continue;

    // Search only when a search term exists
    if (term) {
      const hay = [
        r.farmerName,
        r.farmerPhone,
        r.buyer,
        r.riceType,
        r.date,
        r.landText,
      ]
        .map((value) => safeText(value))
        .join(" ")
        .toLowerCase();

      if (!hay.includes(term)) continue;
    }

    filtered.push(r);
  }

  // Sort records
  if (sort === "oldest") {
    filtered.sort((a, b) => safeText(a.date).localeCompare(safeText(b.date)));
  } else if (sort === "highestProfit") {
    filtered.sort((a, b) => number(b.netKHR) - number(a.netKHR));
  } else if (sort === "highestWeight") {
    filtered.sort((a, b) => number(b.netWeight) - number(a.netWeight));
  } else {
    filtered.sort((a, b) => safeText(b.date).localeCompare(safeText(a.date)));
  }

  return filtered;
}

// កូដសម្រាប់បង្ហាញតារាងកំណត់ត្រា
function appendCell(row, value) {
  const td = document.createElement("td");
  td.textContent = safeText(value);
  row.append(td);
  return td;
}

// កូដសម្រាប់បង្ហាញតារាងកំណត់ត្រា
function renderTable() {
  const list = getFilteredRecords();
  const tbody = $("recordsTable");

  const fragment = document.createDocumentFragment();

  let sumW = 0;
  let sumHarvest = 0;
  let sumExp = 0;
  let sumKHR = 0;
  let sumUSD = 0;

  for (const r of list) {
    const h = number(r.harvestCost);
    const other =
      number(r.fertilizerCost) + number(r.transportCost) + number(r.otherCost);

    const weight = number(r.netWeight);
    const profitKHR = number(r.netKHR);
    const profitUSD = number(r.netUSD);

    sumW += weight;
    sumHarvest += h;
    sumExp += number(r.totalExp);
    sumKHR += profitKHR;
    sumUSD += profitUSD;

    const tr = document.createElement("tr");

    appendCell(tr, r.date);
    appendCell(tr, `${r.farmerName} / ${r.buyer}`);
    appendCell(tr, r.riceType);
    appendCell(tr, r.landText);
    appendCell(tr, `${weight.toFixed(2)} គ.ក្រ`);
    appendCell(tr, `${money(r.grossKHR)} ៛`);
    appendCell(tr, `${money(h)} ៛`);
    appendCell(tr, `${money(other)} ៛`);

    const profit = appendCell(tr, `${money(profitKHR)} ៛`);

    if (profitKHR < 0) {
      profit.className = "negative";
    }

    appendCell(tr, `${profitUSD.toFixed(2)} $`);

    const actions = appendCell(tr, "");

    const createAction = (label, action, color) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "btn-action";
      button.textContent = label;
      button.dataset.action = action;
      button.dataset.id = String(r.id);
      button.style.background = color;

      return button;
    };

    actions.append(
      createAction("វិក្កយបត្រ", "invoice", "#0284c7"),
      createAction("កែ", "edit", "#ea580c"),
      createAction("លុប", "delete", "#dc2626"),
    );

    fragment.append(tr);
  }

  if (!list.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");

    td.colSpan = 11;
    td.className = "empty";
    td.textContent = "មិនទាន់មានកំណត់ត្រា ឬមិនមានលទ្ធផលស្វែងរក។";

    tr.append(td);
    fragment.append(tr);
  }

  tbody.replaceChildren(fragment);

  $("sumWeight").textContent = sumW.toFixed(2);
  $("sumTon").textContent = (sumW / 1000).toFixed(3);
  $("sumHarvestOnly").textContent = money(sumHarvest);
  $("sumTotalExp").textContent = money(sumExp);
  $("sumNetKHR").textContent = money(sumKHR);
  $("sumNetUSD").textContent = sumUSD.toFixed(2);
}

// =========================================
// SALES HISTORY - EVENT DELEGATION
// =========================================
$("recordsTable").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button || !event.currentTarget.contains(button)) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "invoice") {
    openInvoice(id);
  } else if (action === "edit") {
    editRecord(id);
  } else if (action === "delete") {
    deleteRecord(id);
  }
});

// កូដសម្រាប់បន្ថែមជួរថ្មីទៅក្នុងវិក្កយបត្រ
function addInvoiceRow(label, quantity, unitPrice, total) {
  const tr = document.createElement("tr");
  for (const value of [label, quantity, unitPrice, total]) {
    const td = document.createElement("td");
    td.textContent = safeText(value);
    tr.append(td);
  }
  $("invBody").append(tr);
}
// កូដសម្រាប់បង្ហាញទម្ងន់បាវក្នុងវិក្កយបត្រ
function renderBagWeightPage(
  container,
  weights,
  startIndex,
  totalCount,
  pageNo,
) {
  const box = document.createElement("div");
  box.className = "inv-bag-box";
  const heading = document.createElement("strong");
  // បន្ថែមខ្នាត (គិតជា គ.ក្រ/kg) នៅចំណងជើងខាងលើ
  heading.textContent = `📋 តារាងទម្ងន់តាមបាវនីមួយៗ (${startIndex + 1}–${startIndex + weights.length} / ${totalCount} បាវ · គិតជា គ.ក្រ/kg)${pageNo > 1 ? ` · ទំព័របន្ត ${pageNo}` : ""}`;
  box.append(heading);
  const table = document.createElement("table");
  table.className = "bag-grid-table";
  const body = document.createElement("tbody");
  const cols = 10,
    rows = Math.ceil(weights.length / cols);
  for (let row = 0; row < rows; row++) {
    const tr = document.createElement("tr");
    for (let col = 0; col < cols; col++) {
      const idx = col * rows + row;
      const td = document.createElement("td");
      // ដាក់ "គ.ក្រ" ក្នុងប្រអប់នីមួយៗ (ឧទាហរណ៍៖ 1. 110 គ.ក្រ)
      td.textContent =
        idx < weights.length
          ? `${startIndex + idx + 1}. ${number(weights[idx])} គ.ក្រ`
          : "";
      tr.append(td);
    }
    body.append(tr);
  }
  table.append(body);
  box.append(table);
  container.append(box);
}

// កូដសម្រាប់បង្កើតទំព័របន្តវិក្កយបត្រ
function makeBagContinuationPage(pageNo, totalCount) {
  const page = document.createElement("section");
  page.className = "invoice-paper invoice-continuation";
  const header = document.createElement("div");
  header.className = "inv-header";
  const img = document.createElement("img");
  img.className = "inv-logo";
  img.src = document.querySelector(".inv-logo").src;
  img.alt = "Logo កសិករខ្មែរ";
  const title = document.createElement("div");
  title.className = "inv-title";
  const h = document.createElement("h2");
  h.textContent = "តារាងទម្ងន់តាមបាវនីមួយៗ";
  const en = document.createElement("strong");
  en.textContent = "RICE BAG WEIGHT DETAILS";
  const sub = document.createElement("div");
  sub.className = "inv-subtitle";
  sub.textContent = `ទំព័រ ${pageNo} · សរុប ${totalCount} បាវ`;
  title.append(h, en, sub);
  header.append(img, title);
  page.append(header);
  return page;
}
// កូដសម្រាប់បង្ហាញវិក្កយបត្រទៅអ្នកប្រើប្រាស់
function openInvoice(id) {
  const r = records.find((x) => String(x.id) === String(id));
  if (!r) return;
  lastInvoiceId = r.id;
  const pages = $("invPages");
  pages.querySelectorAll(".invoice-continuation").forEach((p) => p.remove());
  const meta = $("invMeta");
  meta.replaceChildren();
  const fields = [
    ["👨‍🌾", "អ្នកលក់ (កសិករ)", r.farmerName],
    ["📞", "លេខទូរស័ព្ទ", r.farmerPhone],
    ["🌾", "ប្រភេទស្រូវ", r.riceType],
    ["🤝", "អ្នកទិញ", r.buyer],
    ["📅", "ថ្ងៃទីលក់", r.date],
    ["📐", "ផ្ទៃដីស្រែ", r.landText],
  ];
  fields.forEach(([icon, label, value]) => {
    const div = document.createElement("div");
    div.className = "inv-meta-box";

    const iconSpan = document.createElement("span");
    iconSpan.className = "meta-icon";
    iconSpan.textContent = icon;

    const strong = document.createElement("strong");
    strong.textContent = label + "៖ ";

    div.append(iconSpan, strong, document.createTextNode(safeText(value)));
    meta.append(div);
  });

  $("invFarmerSignName").textContent = `(${r.farmerName})`;
  $("invBuyerSignName").textContent = `(${r.buyer})`;
  $("invBody").replaceChildren();
  const priceText =
    r.priceUnit === "ton"
      ? `${money(r.priceInput)} ៛/តោន`
      : `${number(r.pricePerKg).toLocaleString("en-US", { maximumFractionDigits: 2 })} ៛/គ.ក្រ`;

  addInvoiceRow(
    `ទម្ងន់ស្រូវសរុប (${r.bagCount} បាវ)`,
    `${formatWeight(r.grossWeight)} គ.ក្រ`,
    "—",
    "—",
  );
  addInvoiceRow(
    `ដកទម្ងន់សំបកបាវ (${r.weightPerBag} គ.ក្រ/បាវ) និងសំណើម (${r.deductPercent}%)`,
    `${formatWeight(r.totalDeduct)} គ.ក្រ`,
    "—",
    "—",
  );
  addInvoiceRow(
    "ទម្ងន់ស្រូវសុទ្ធ",
    `${formatWeight(r.netWeight)} គ.ក្រ (${(number(r.netWeight) / 1000).toFixed(3)} តោន)`,
    priceText,
    `${money(r.grossKHR)} ៛`,
  );

  if (number(r.harvestCost) > 0)
    addInvoiceRow(
      "ដកថ្លៃឈ្នួលច្រូតកាត់",
      `ផ្ទៃដី ${r.landText}`,
      number(r.harvestRatePerHa) > 0
        ? `${money(r.harvestRatePerHa)} ៛/ហិកតា`
        : "—",
      `-${money(r.harvestCost)} ៛`,
    );
  if (number(r.fertilizerCost) > 0)
    addInvoiceRow(
      "ដកថ្លៃជី និងថ្នាំកសិកម្ម",
      "—",
      "—",
      `-${money(r.fertilizerCost)} ៛`,
    );
  if (number(r.transportCost) > 0)
    addInvoiceRow(
      "ដកថ្លៃដឹកជញ្ជូនស្រូវ",
      "—",
      "—",
      `-${money(r.transportCost)} ៛`,
    );
  if (number(r.otherCost) > 0)
    addInvoiceRow(
      "ដកចំណាយផ្សេងៗ (ពូជ/ភ្ជួរ/ប្រេង)",
      "—",
      "—",
      `-${money(r.otherCost)} ៛`,
    );
  addInvoiceRow("សរុបការចំណាយទាំងអស់", "—", "—", `${money(r.totalExp)} ៛`);
  addInvoiceRow("ប្រាក់ចំណេញសុទ្ធ (រៀល)", "—", "—", `${money(r.netKHR)} ៛`);
  addInvoiceRow(
    `ប្រាក់ចំណេញសុទ្ធ (ដុល្លារ @ ${money(r.exRate)} ៛)`,
    `—`,
    "—",
    `${number(r.netUSD).toFixed(2)} $`,
  );
  const bagBox = $("invBagDetails");
  bagBox.replaceChildren();
  const weights = Array.isArray(r.bagWeights) ? r.bagWeights : [];
  if (weights.length) {
    // A5: show a maximum of 200 bag weights on each printed page.
    const BAGS_PER_PAGE = 200;
    const first = weights.slice(0, BAGS_PER_PAGE);
    renderBagWeightPage(bagBox, first, 0, weights.length, 1);
    bagBox.style.display = "block";
    for (
      let offset = BAGS_PER_PAGE, pageNo = 2;
      offset < weights.length;
      offset += BAGS_PER_PAGE, pageNo++
    ) {
      const page = makeBagContinuationPage(pageNo, weights.length);
      renderBagWeightPage(
        page,
        weights.slice(offset, offset + BAGS_PER_PAGE),
        offset,
        weights.length,
        pageNo,
      );
      pages.append(page);
    }
  } else bagBox.style.display = "none";
  $("invoiceModal").style.display = "block";
}
// កូដសម្រាប់បិទវិក្កយបត្រ
function closeInvoice() {
  $("invoiceModal").style.display = "none";
}

// កូដសម្រាប់ទាញយកទិន្នន័យជា CSV
function exportCSV() {
  const list = getFilteredRecords();
  if (!list.length) {
    alert("មិនមានទិន្នន័យសម្រាប់ទាញយកទេ!");
    return;
  }
  const headers = [
    "ថ្ងៃខែ",
    "កសិករ(អ្នកលក់)",
    "លេខទូរស័ព្ទកសិករ",
    "អ្នកទិញ",
    "ប្រភេទស្រូវ",
    "ផ្ទៃដី",
    "ទម្ងន់សរុប",
    "ដកទម្ងន់",
    "ទម្ងន់សុទ្ធ(គ.ក្រ)",
    "តម្លៃស្រូវ(រៀល/គ.ក្រ)",
    "ប្រាក់លក់សរុប(រៀល)",
    "ថ្លៃច្រូត(រៀល)",
    "ថ្លៃជី/ថ្នាំ(រៀល)",
    "ថ្លៃដឹកជញ្ជូន(រៀល)",
    "ចំណាយផ្សេងៗ(រៀល)",
    "ចំណាយសរុប(រៀល)",
    "ចំណេញសុទ្ធ(រៀល)",
    "ចំណេញសុទ្ធ(ដុល្លារ)",
    "ទម្ងន់តាមបាវនីមួយៗ",
  ];
  const lines = [headers.map(escapeCSV).join(",")];
  for (const r of list) {
    const row = [
      r.date,
      r.farmerName,
      r.farmerPhone,
      r.buyer,
      r.riceType,
      r.landText,
      r.grossWeight,
      r.totalDeduct,
      r.netWeight,
      r.pricePerKg,
      r.grossKHR,
      r.harvestCost,
      r.fertilizerCost,
      r.transportCost,
      r.otherCost,
      r.totalExp,
      r.netKHR,
      r.netUSD,
      r.bagWeights?.length ? r.bagWeights.join(" | ") : "វាយសរុបផ្ទាល់",
    ];
    lines.push(row.map(escapeCSV).join(","));
  }
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "របាយការណ៍លក់ស្រូវ.csv";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// កូដសម្រាប់ Backup និង Restore ទិន្នន័យ JSON
function backupJSON(suffix = "") {
  try {
    const payload = {
      app: "Rice Sales Management",
      version: 24,
      exportedAt: new Date().toISOString(),
      records,
      profile: {
        name: $("farmerName").value,
        phone: $("farmerPhone").value,
      },
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;

    const tag = suffix ? `-${suffix}` : "";

    a.download = `rice-sales-backup${tag}-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    document.body.append(a);
    a.click();
    a.remove();

    // កត់ត្រាពេលវេលា នៅពេលចាប់ផ្ដើមការទាញយក Backup
    if (typeof window.markRiceBackupSuccess === "function") {
      window.markRiceBackupSuccess();
    }

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("Backup failed:", error);
    alert("មិនអាចបង្កើតឯកសារ Backup បានទេ។ សូមព្យាយាមម្ដងទៀត។");
  }
}

// កូដសម្រាប់ Restore ទិន្នន័យ JSON
async function restoreJSON(file) {
  if (!file) return;
  try {
    if (file.size > 25 * 1024 * 1024)
      throw new Error("Backup file is larger than 25 MB");
    const data = JSON.parse(await file.text());
    const incoming = Array.isArray(data) ? data : data?.records;
    if (!Array.isArray(incoming))
      throw new Error("Backup file does not contain records array");
    if (incoming.length > 50000)
      throw new Error("Backup contains too many records");
    if (
      !incoming.every(
        (item) => item && typeof item === "object" && !Array.isArray(item),
      )
    )
      throw new Error("Backup contains invalid records");
    const normalized = incoming.map(normalizeRecord);
    const used = new Set();
    normalized.forEach((r) => {
      const key = String(r.id);
      if (used.has(key)) r.id = makeId();
      used.add(String(r.id));
    });
    if (
      !confirm(
        `រកឃើញ ${normalized.length} កំណត់ត្រា។ ការស្តារនឹងជំនួសទិន្នន័យបច្ចុប្បន្ន។ ប្រសិនបើមានទិន្នន័យចាស់ កម្មវិធីនឹងទាញយក Backup មុនស្តារជាមុនសិន។ តើបន្តឬទេ?`,
      )
    )
      return;
    if (records.length) backupJSON("pre-restore");
    if (!persistRecords(normalized)) return;
    if (data && !Array.isArray(data) && data.profile) {
      $("farmerName").value = safeText(data.profile.name);
      $("farmerPhone").value = safeText(data.profile.phone);
      setProfileFromForm();
    }
    renderTable();
    alert("បានស្តារទិន្នន័យដោយជោគជ័យ។");
  } catch (err) {
    console.error("Restore failed:", err);
    alert(
      "មិនអាចស្តារឯកសារ Backup នេះបានទេ។ សូមពិនិត្យថាជា JSON Backup ត្រឹមត្រូវ។ ទិន្នន័យបច្ចុប្បន្នមិនត្រូវបានជំនួសទេ។",
    );
  }
}

// កូដសម្រាប់ភ្ជាប់ Event Listeners ទៅ UI
function bindEvents() {
  $("btnAddBag").addEventListener("click", addBag);
  $("btnClearBags").addEventListener("click", clearBags);
  $("singleBagWeight").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addBag();
    }
  });
  ["landHa", "landRai", "landAre", "harvestRatePerHa"].forEach((id) =>
    $(id).addEventListener("input", updateHarvestFromRate),
  );
  $("totalHarvestCost").addEventListener("input", () => {
    harvestManualOverride = true;
    calculate();
  });
  $("btnAutoHarvest").addEventListener("click", () => {
    harvestManualOverride = false;
    updateHarvestFromRate();
  });
  [
    "grossWeight",
    "bagCount",
    "weightPerBag",
    "deductPercent",
    "ricePrice",
    "exchangeRate",
    "fertilizerCost",
    "transportCost",
    "otherCost",
  ].forEach((id) => $(id).addEventListener("input", calculate));
  $("priceUnit").addEventListener("change", calculate);
  ["searchBuyer", "filterRiceType", "sortOrder"].forEach((id) =>
    $(id).addEventListener(
      id === "searchBuyer" ? "input" : "change",
      renderTable,
    ),
  );
  $("btnResetFilter").addEventListener("click", () => {
    $("searchBuyer").value = "";
    $("filterRiceType").value = "";
    $("sortOrder").value = "newest";
    renderTable();
  });
  $("saveBtn").addEventListener("click", saveRecord);
  $("cancelEditBtn").addEventListener("click", cancelEdit);
  $("resetFormBtn").addEventListener("click", () => {
    if (confirm("តើអ្នកចង់សម្អាត Form មែនទេ?")) resetForm();
  });
  $("btnExportCSV").addEventListener("click", exportCSV);
  $("btnBackup").addEventListener("click", backupJSON);
  $("restoreFile").addEventListener("change", (e) => {
    restoreJSON(e.target.files[0]);
    e.target.value = "";
  });

  $("btnPrintInv").addEventListener("click", saveAsPDF);
  $("btnCloseInv").addEventListener("click", closeInvoice);
  $("invoiceModal").addEventListener("click", (e) => {
    if (e.target === $("invoiceModal")) closeInvoice();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeInvoice();
  });
  ["farmerName", "farmerPhone"].forEach((id) =>
    $(id).addEventListener("change", setProfileFromForm),
  );
}

// កូដសម្រាប់ចាប់ផ្តើមកម្មវិធី
function init() {
  loadStorage();
  setTodayDate();
  bindEvents();
  renderBagList();
  updateHarvestHint();
  calculate();
  renderTable();
}
init();

/* =========================================
   RICE MANAGEMENT V1.0 FOOTER ENGINE
========================================= */
// កូដសម្រាប់បង្ហាញ Footer និងបង្ហាញស្ថានភាពប្រព័ន្ធ
(function () {
  "use strict";

  function initRiceFooter() {
    const footer = document.getElementById("customFooter");

    if (!footer || footer.dataset.initialized === "true") return;

    footer.dataset.initialized = "true";

    const $ = (id) => document.getElementById(id);

    const statusDot = $("footerStatusDot");
    const statusText = $("footerStatusText");

    const backupText = $("footerBackupText");
    const backupBtn = $("footerBackupBtn");

    const clock = $("footerClock");
    const date = $("footerDate");

    const helpModal = $("footerHelpModal");
    const helpBtn = $("footerHelpBtn");
    const helpClose = $("footerHelpClose");

    /* SYSTEM STATUS */
    // ពិនិត្យថា localStorage អាចប្រើបាន និងមិនមានកំហុស

    /* SYSTEM STATUS - AUTO CHECK */

    function checkSystemStatus() {
      try {
        const testKey = "__rice_footer_test__";

        localStorage.setItem(testKey, "ok");
        localStorage.removeItem(testKey);

        statusDot.classList.remove("status-error");
        statusText.textContent = navigator.onLine
          ? "System Ready"
          : "System Ready • Offline";
      } catch (error) {
        statusDot.classList.add("status-error");
        statusText.textContent = "Storage Error";
      }
    }

    // ពិនិត្យពេលបើកកម្មវិធី
    checkSystemStatus();

    // ពិនិត្យពេលអ៊ីនធឺណិតដាច់
    window.addEventListener("offline", checkSystemStatus);

    // ពិនិត្យពេលអ៊ីនធឺណិតភ្ជាប់វិញ
    window.addEventListener("online", checkSystemStatus);

    /* BACKUP REMINDER */
    const BACKUP_KEY = "riceManagementLastBackup";
    // ពិនិត្យថាតើមាន Backup ចុងក្រោយទេ ហើយបង្ហាញស្ថានភាព
    function updateBackupStatus() {
      const lastBackup = localStorage.getItem(BACKUP_KEY);

      if (!lastBackup) {
        backupText.textContent = "Backup: មិនទាន់មាន";
        backupBtn.title = "សូមធ្វើ Backup ទិន្នន័យ";
        return;
      }

      const backupDate = new Date(lastBackup);

      if (isNaN(backupDate.getTime())) {
        backupText.textContent = "Backup: ពិនិត្យឡើងវិញ";
        return;
      }

      const now = new Date();
      const days = Math.floor((now - backupDate) / 86400000);

      if (days === 0) {
        backupText.textContent = "Backup: ថ្ងៃនេះ";
      } else {
        backupText.textContent = "Backup: " + days + " ថ្ងៃមុន";
      }

      backupBtn.title =
        "Backup ចុងក្រោយ: " +
        backupDate.toLocaleString("km-KH", {
          timeZone: "Asia/Phnom_Penh",
        });
    }

    updateBackupStatus();

    /*​ 
    បង្កើតមុខងារ markRiceBackupSuccess ដែលអាចប្រើបាននៅក្រៅ script ដើម្បីកត់ត្រាពេលវេលា Backup ចុងក្រោយនៅក្នុង localStorage និងធ្វើការអាប់ដេតស្ថានភាព Backup នៅក្នុង Footer
    */
    window.markRiceBackupSuccess = function () {
      localStorage.setItem(BACKUP_KEY, new Date().toISOString());

      updateBackupStatus();
    };

    backupBtn.addEventListener("click", function () {
      const lastBackup = localStorage.getItem(BACKUP_KEY);

      if (!lastBackup) {
        alert("សូមធ្វើ Export / Backup ទិន្នន័យរបស់អ្នកជាមុនសិន។");
        return;
      }

      const backupDate = new Date(lastBackup);

      alert(
        "Backup ចុងក្រោយ៖\n" +
          backupDate.toLocaleString("km-KH", {
            timeZone: "Asia/Phnom_Penh",
          }) +
          "\n\nសូមធ្វើ Backup ជាប្រចាំ ដើម្បីការពារទិន្នន័យ។",
      );
    });

    /* LIVE CLOCK - CAMBODIA */
    const cambodiaTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Phnom_Penh",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const cambodiaDate = new Intl.DateTimeFormat("km-KH", {
      timeZone: "Asia/Phnom_Penh",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    //​ ពិនិត្យថាតើម៉ោងនៅកម្ពុជា ត្រូវបានបង្ហាញត្រឹមត្រូវ ឬទេ
    function updateClock() {
      const now = new Date();

      clock.textContent = cambodiaTime.format(now);
      date.textContent = cambodiaDate.format(now);
    }

    updateClock();

    const clockTimer = setInterval(updateClock, 1000);

    /* HELP MODAL */
    // បង្ហាញ និងបិទ Help Modal
    function openHelp() {
      clearTimeout(scrollTimer);

      footer.classList.remove("footer-hidden");

      helpModal.classList.add("active");
      helpModal.setAttribute("aria-hidden", "false");

      helpClose.focus();
    }

    // បិទ Help Modal
    function closeHelp() {
      helpModal.classList.remove("active");
      helpModal.setAttribute("aria-hidden", "true");

      helpBtn.focus();
    }

    helpBtn.addEventListener("click", openHelp);

    helpClose.addEventListener("click", closeHelp);

    helpModal.addEventListener("click", function (event) {
      if (event.target === helpModal) {
        closeHelp();
      }
    });
    // បិទ Help Modal ពេលអ្នកចុច Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && helpModal.classList.contains("active")) {
        closeHelp();
      }
    });

    /*SMART AUTO-HIDE STICKY FOOTER */

    /* =========================================
   SMART FLOATING FOOTER
   Stable Scroll Detection
========================================= */

    let lastScrollY = window.scrollY;
    let scrollTimer = null;
    let animationFrame = null;

    const SCROLL_THRESHOLD = 8;
    const TOP_THRESHOLD = 60;
    const SHOW_DELAY = 1800;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function showFooter() {
      footer.classList.remove("footer-hidden");
    }

    function hideFooter() {
      if (!helpModal.classList.contains("active")) {
        footer.classList.add("footer-hidden");
      }
    }

    function handleWindowScroll() {
      // Avoid unnecessary animation when reduced motion is enabled
      if (reduceMotion.matches) {
        clearTimeout(scrollTimer);
        showFooter();
        lastScrollY = window.scrollY;
        return;
      }

      // Keep Footer visible while Help is open
      if (helpModal.classList.contains("active")) {
        clearTimeout(scrollTimer);
        showFooter();
        lastScrollY = window.scrollY;
        return;
      }

      // Limit processing to one update per animation frame
      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(function () {
        animationFrame = null;

        const currentScrollY = Math.max(0, window.scrollY);
        const difference = currentScrollY - lastScrollY;

        lastScrollY = currentScrollY;

        // Always show near the top
        if (currentScrollY <= TOP_THRESHOLD) {
          clearTimeout(scrollTimer);
          showFooter();
          return;
        }

        // Detect scroll direction
        if (Math.abs(difference) >= SCROLL_THRESHOLD) {
          if (difference > 0) {
            hideFooter();
          } else {
            showFooter();
          }
        }

        // Reset timer while scrolling
        clearTimeout(scrollTimer);

        // Show after scrolling stops
        scrollTimer = setTimeout(function () {
          showFooter();
        }, SHOW_DELAY);
      });
    }

    // Main page scroll listener
    window.addEventListener("scroll", handleWindowScroll, {
      passive: true,
    });

    // Keep Footer visible during interaction
    footer.addEventListener("focusin", showFooter);
    footer.addEventListener("mouseenter", showFooter);

    // Reduced motion changes
    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", function (event) {
        if (event.matches) {
          clearTimeout(scrollTimer);
          showFooter();
        }
      });
    }

    window.addEventListener("beforeunload", function () {
      clearInterval(clockTimer);
      clearTimeout(scrollTimer);

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }
    });

    /* =========================================
   RICE SYSTEM - DYNAMIC FOOTER WIDTH
   Automatically follow actual Sidebar width
========================================= */

    (function initDynamicFooterWidth() {
      const layout = document.getElementById("appLayout");
      const sidebar = document.getElementById("appSidebar");
      const footer = document.getElementById("customFooter");

      if (!layout || !sidebar || !footer) return;

      let resizeFrame = null;

      function updateFooterWidth() {
        resizeFrame = null;

        const isMobile = window.matchMedia("(max-width: 680px)").matches;

        const layoutRect = layout.getBoundingClientRect();

        if (isMobile) {
          footer.style.left = "0px";
          footer.style.right = "0px";
          return;
        }

        const sidebarRect = sidebar.getBoundingClientRect();

        // Footer ចាប់ផ្ដើមត្រង់គែម Sidebar
        // ដោយគិតធៀបនឹង app-layout
        const footerLeft = sidebarRect.right - layoutRect.left;

        footer.style.left = `${Math.max(0, footerLeft)}px`;

        // បិទគម្លាតខាងស្តាំ
        footer.style.right = "0px";
      }
      //បង្កើតមុខងារ scheduleFooterUpdate ដើម្បីធ្វើការអាប់ដេតទំហំ Footer នៅពេលមានការផ្លាស់ប្តូរទំហំ Sidebar ឬ Layout
      function scheduleFooterUpdate() {
        if (resizeFrame !== null) return;
        resizeFrame = requestAnimationFrame(updateFooterWidth);
      }

      let footerResizeObserver = null;

      if (typeof ResizeObserver !== "undefined") {
        footerResizeObserver = new ResizeObserver(scheduleFooterUpdate);
        footerResizeObserver.observe(layout);
        footerResizeObserver.observe(sidebar);
      }

      window.addEventListener("resize", scheduleFooterUpdate, {
        passive: true,
      });

      layout.addEventListener("transitionend", scheduleFooterUpdate);
      sidebar.addEventListener("transitionend", scheduleFooterUpdate);

      scheduleFooterUpdate();
    })();

    console.log("Rice Management v1.0 Footer Initialized Successfully");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRiceFooter, {
      once: true,
    });
  } else {
    initRiceFooter();
  }
})();

// =========================================================
// ដាក់ពណ៌លើលេខរៀងតាមបាវនីមួយៗ (ចាប់យកគ្រប់លេខរៀង 1 ដល់ 1000+ គ្រប់ Tag)
// =========================================================
// =========================================================
// កញ្ចប់បង្កើនល្បឿនប្រព័ន្ធ (Zero-Lag Performance Patch)
// =========================================================

// ១. កាត់បន្ថយបន្ទុក localStorage ពេលកំពុងវាយបញ្ចូលទម្ងន់បាវ (ដោះស្រាយចំណុចទី ៣ និង ៥)
(function () {
  const rawSetItem = localStorage.setItem.bind(localStorage);
  const pendingWrites = new Map();
  let flushTimer = null;

  localStorage.setItem = function (key, value) {
    pendingWrites.set(key, value);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => {
      pendingWrites.forEach((val, k) => rawSetItem(k, val));
      pendingWrites.clear();
    }, 300); // រង់ចាំឈប់វាយលេខ 0.3 វិនាទី ទើបរក្សាទុកម្តង (ជួយឱ្យក្តារចុចដើរលឿនរលូន)
  };
})();

// ២. ដាក់ពណ៌លេខរៀងបាវដោយមិនធ្វើឱ្យអាក់ (ដោះស្រាយចំណុចទី ១, ២, ៤ និង ៥)
(function () {
  let colorTimer = null;

  function colorizeBagNumbersFast() {
    observer.disconnect(); // បិទការតាមដានបណ្តោះអាសន្ន កុំឱ្យវិលជុំ

    const cells = document.querySelectorAll(
      ".bag-grid-table td, .inv-bag-box td, .bag-list td",
    );
    for (let i = 0; i < cells.length; i++) {
      const td = cells[i];
      if (td.firstElementChild) continue; // រំលងប្រអប់ដែលបានដាក់ពណ៌រួចហើយភ្លាមៗ

      const text = td.textContent.trim();
      const match = text.match(/^(\d+\.)\s*([\d.,]+\s*គ\.ក្រ.*)$/);
      if (match) {
        td.innerHTML = `<span class="bag-num">${match[1]}</span> ${match[2]}`;
      }
    }

    observer.observe(document.body, { childList: true, subtree: true });
  }

  const observer = new MutationObserver((mutations) => {
    // ដំណើរការតែពេលមានការបន្ថែម ឬលុបជួរតារាងថ្មី (មិនរំខានពេលវាយអក្សរធម្មតា)
    let hasAddedNodes = false;
    for (let i = 0; i < mutations.length; i++) {
      if (mutations[i].addedNodes.length > 0) {
        hasAddedNodes = true;
        break;
      }
    }
    if (!hasAddedNodes) return;

    clearTimeout(colorTimer);
    colorTimer = setTimeout(colorizeBagNumbersFast, 80);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      colorizeBagNumbersFast();
      observer.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    colorizeBagNumbersFast();
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
