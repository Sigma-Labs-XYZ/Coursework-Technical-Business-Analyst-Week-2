// ==========================================================================
// MOCK DATA — hard-coded customers for prototype demonstration only
// ==========================================================================

const mockCustomers = {
  A1001: {
    postcode: "AB1 2CD",
    name: "Alice Whitfield",
    hasAccountData: true,
    account: {
      product: "Personal Loan",
      balance: 1250.00,
      arrears: 210.00,
      status: "30 days overdue"
    },
    eligibilityDataAvailable: true,
    eligibilityFlags: {
      multipleDelinquentProducts: false,
      brokenArrangement12mo: false,
      vulnerabilityIndicator: false,
      legalDefaultActivity: false,
      outsideStandardLimits: false
    },
    repaymentOptions: [
      { label: "£50/month for 12 months", amount: 50, frequency: "Monthly", duration: "12 months" },
      { label: "£75/month for 8 months", amount: 75, frequency: "Monthly", duration: "8 months" },
      { label: "£120/month for 5 months", amount: 120, frequency: "Monthly", duration: "5 months" }
    ]
  },
  C3003: {
    postcode: "EF3 4GH",
    name: "Carl Ibrahim",
    hasAccountData: true,
    account: {
      product: "Credit Card",
      balance: 890.50,
      arrears: 145.00,
      status: "45 days overdue"
    },
    eligibilityDataAvailable: false,
    eligibilityFlags: {},
    repaymentOptions: []
  },
  D4004: {
    postcode: "IJ5 6KL",
    name: "Diane Osei",
    hasAccountData: true,
    account: {
      product: "Overdraft",
      balance: 2100.00,
      arrears: 480.00,
      status: "60 days overdue"
    },
    eligibilityDataAvailable: true,
    eligibilityFlags: {
      multipleDelinquentProducts: false,
      brokenArrangement12mo: true,
      vulnerabilityIndicator: false,
      legalDefaultActivity: false,
      outsideStandardLimits: false
    },
    repaymentOptions: []
  },
  E5005: {
    postcode: "MN7 8OP",
    name: "Edward Nguyen",
    hasAccountData: false,
    account: null,
    eligibilityDataAvailable: true,
    eligibilityFlags: {
      multipleDelinquentProducts: false,
      brokenArrangement12mo: false,
      vulnerabilityIndicator: false,
      legalDefaultActivity: false,
      outsideStandardLimits: false
    },
    repaymentOptions: []
  }
};

const eligibilityFlagLabels = {
  multipleDelinquentProducts: "Multiple concurrent delinquent products",
  brokenArrangement12mo: "Broken arrangement in the previous 12 months",
  vulnerabilityIndicator: "Vulnerability indicator present",
  legalDefaultActivity: "Legal correspondence / formal default activity",
  outsideStandardLimits: "Requested terms outside agreed standard limits"
};

const referralReasonCopy = {
  "Identity verification failed": "We could not verify your identity, so we are unable to show your account information through self-service.",
  "Required account information unavailable": "We could not retrieve the account information needed to continue online.",
  "Required eligibility data unavailable": "We do not yet have all the information we need to assess your eligibility for self-service options.",
  "Customer not eligible for self-service": "Your case needs a closer look from a member of our collections team before an arrangement can be agreed.",
  "No suitable repayment option available": "None of our standard self-service options were suitable for your situation."
};

// ==========================================================================
// PROTOTYPE STATE — in-memory only, no localStorage/backend
// ==========================================================================

let state = null;

// persists across resets so Screen 14 can show a running history across demos
const journeyHistory = [
  {
    caseRef: "EXAMPLE-1001",
    journeyType: "Repayment arrangement",
    keyActions: "Verified, account viewed, plan selected, confirmed",
    timestamp: "2026-08-01 09:12",
    outcome: "completed",
    confirmedDetails: "£75/month for 8 months"
  },
  {
    caseRef: "EXAMPLE-2002",
    journeyType: "Promise to pay",
    keyActions: "Verified, account viewed, eligibility check failed",
    timestamp: "2026-08-03 14:47",
    outcome: "routed",
    confirmedDetails: "N/A"
  }
];

function newState() {
  return {
    customerId: null,
    verification: null,
    selectedJourney: null,
    eligibilityDataCheck: null,
    eligibilityResult: null,
    selectedOption: null,
    ptpDetails: null,
    confirmation: null,
    referralReason: null,
    outcome: "in-progress",
    lastCompletedStage: "landing",
    auditLog: []
  };
}

function resetState() {
  state = newState();
  document.getElementById("header-status").textContent = "";
}

function logAudit(stage, action) {
  state.auditLog.push({ stage: stage, action: action, timestamp: new Date().toISOString() });
  state.lastCompletedStage = stage;
}

function recordHistory(outcome, confirmedDetails) {
  journeyHistory.push({
    caseRef: state.customerId || "UNVERIFIED",
    journeyType: state.selectedJourney === "arrangement" ? "Repayment arrangement" :
                 state.selectedJourney === "ptp" ? "Promise to pay" : "N/A",
    keyActions: state.auditLog.map(function (e) { return e.action; }).join(", "),
    timestamp: new Date().toISOString(),
    outcome: outcome,
    confirmedDetails: confirmedDetails || "N/A"
  });
}

// ==========================================================================
// NAVIGATION
// ==========================================================================

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(function (el) {
    el.classList.remove("active");
  });
  document.querySelector('.screen[data-screen="' + id + '"]').classList.add("active");
  window.scrollTo(0, 0);
}

function updateHeaderStatus() {
  var el = document.getElementById("header-status");
  if (state && state.customerId) {
    el.textContent = "Demo customer: " + state.customerId;
  } else {
    el.textContent = "";
  }
}

function goToVerify() {
  resetState();
  document.getElementById("input-ref").value = "";
  document.getElementById("input-postcode").value = "";
  showScreen("verify");
}

function startOver() {
  resetState();
  showScreen("landing");
}

// ==========================================================================
// SCREEN 2: IDENTITY VERIFICATION
// ==========================================================================

function verifyCustomer() {
  var ref = document.getElementById("input-ref").value.trim().toUpperCase();
  var postcode = document.getElementById("input-postcode").value.trim().toUpperCase();
  var record = mockCustomers[ref];

  if (record && record.postcode.toUpperCase() === postcode) {
    state.customerId = ref;
    state.verification = { result: "success" };
    logAudit("verify", "Identity verification succeeded");
    updateHeaderStatus();

    if (!record.hasAccountData) {
      state.referralReason = "Required account information unavailable";
      logAudit("account-summary", "Routed to agent: account information unavailable");
      recordHistory("routed", "N/A");
      renderRoutedAgent();
      showScreen("routed-agent");
      return;
    }

    renderAccountSummary();
    showScreen("account-summary");
  } else {
    state.verification = { result: "failed" };
    state.referralReason = "Identity verification failed";
    logAudit("verify", "Identity verification failed");
    recordHistory("routed", "N/A");
    showScreen("verify-failed");
  }
}

// ==========================================================================
// SCREEN 4: ACCOUNT SUMMARY
// ==========================================================================

function renderAccountSummary() {
  var record = mockCustomers[state.customerId];
  var account = record.account;
  var html =
    '<div class="data-row"><span>Name</span><strong>' + record.name + "</strong></div>" +
    '<div class="data-row"><span>Product</span><strong>' + account.product + "</strong></div>" +
    '<div class="data-row"><span>Outstanding balance</span><strong>£' + account.balance.toFixed(2) + "</strong></div>" +
    '<div class="data-row"><span>Arrears</span><strong>£' + account.arrears.toFixed(2) + "</strong></div>" +
    '<div class="data-row"><span>Status</span><strong>' + account.status + "</strong></div>";
  document.getElementById("account-summary-content").innerHTML = html;
  logAudit("account-summary", "Account summary viewed");
}

// ==========================================================================
// SCREEN 5: CHOOSE NEXT ACTION
// ==========================================================================

function chooseJourney(journey) {
  state.selectedJourney = journey;
  logAudit("choose-action", "Selected journey: " + (journey === "arrangement" ? "Repayment arrangement" : "Promise to pay"));
  document.getElementById("eligibility-data-content").innerHTML = "";
  showScreen("eligibility-data");
  renderEligibilityDataCheck();
}

// ==========================================================================
// SCREEN 6: ELIGIBILITY DATA CHECK (US-03 mandatory gate before US-06)
// ==========================================================================

function renderEligibilityDataCheck() {
  var record = mockCustomers[state.customerId];
  var available = record.eligibilityDataAvailable;
  var html = '<div class="check-item"><span>Required eligibility data available</span>' +
    '<span class="' + (available ? "check-ok" : "check-fail") + '">' + (available ? "Yes" : "No") + "</span></div>";
  document.getElementById("eligibility-data-content").innerHTML = html;
}

function runEligibilityDataCheck() {
  var record = mockCustomers[state.customerId];

  if (!record.eligibilityDataAvailable) {
    state.eligibilityDataCheck = "missing";
    state.referralReason = "Required eligibility data unavailable";
    logAudit("eligibility-data", "Routed to agent: required eligibility data unavailable");
    recordHistory("routed", "N/A");
    renderRoutedAgent();
    showScreen("routed-agent");
    return;
  }

  state.eligibilityDataCheck = "available";
  logAudit("eligibility-data", "Required eligibility data confirmed available");
  renderEligibilityAssessment();
  showScreen("eligibility-assessment");
}

// ==========================================================================
// SCREEN 7: ELIGIBILITY ASSESSMENT
// ==========================================================================

function renderEligibilityAssessment() {
  var record = mockCustomers[state.customerId];
  var flags = record.eligibilityFlags;
  var html = "";
  Object.keys(eligibilityFlagLabels).forEach(function (key) {
    var failed = flags[key];
    html += '<div class="check-item"><span>' + eligibilityFlagLabels[key] + '</span>' +
      '<span class="' + (failed ? "check-fail" : "check-ok") + '">' + (failed ? "Fails" : "Clear") + "</span></div>";
  });
  document.getElementById("eligibility-assessment-content").innerHTML = html;
}

function runEligibilityAssessment() {
  var record = mockCustomers[state.customerId];
  var flags = record.eligibilityFlags;
  var failedFlag = Object.keys(flags).find(function (key) { return flags[key]; });

  if (failedFlag) {
    state.eligibilityResult = { eligible: false, reason: eligibilityFlagLabels[failedFlag] };
    state.referralReason = "Customer not eligible for self-service";
    logAudit("eligibility-assessment", "Routed to agent: not eligible (" + eligibilityFlagLabels[failedFlag] + ")");
    recordHistory("routed", "N/A");
    renderRoutedAgent();
    showScreen("routed-agent");
    return;
  }

  state.eligibilityResult = { eligible: true, reason: null };
  logAudit("eligibility-assessment", "Eligible for self-service");

  if (state.selectedJourney === "arrangement") {
    renderRepaymentOptions();
    showScreen("repayment-options");
  } else {
    document.getElementById("ptp-amount").value = "";
    document.getElementById("ptp-date").value = "";
    document.getElementById("ptp-error").classList.add("hidden");
    showScreen("ptp");
  }
}

// ==========================================================================
// SCREEN 8A: REPAYMENT OPTIONS
// ==========================================================================

function renderRepaymentOptions() {
  var record = mockCustomers[state.customerId];
  var html = "";
  record.repaymentOptions.forEach(function (option, index) {
    html += '<button class="btn btn-option" onclick="selectRepaymentOption(' + index + ')">' + option.label + "</button>";
  });
  document.getElementById("repayment-options-content").innerHTML = html;
}

function selectRepaymentOption(index) {
  var record = mockCustomers[state.customerId];
  state.selectedOption = record.repaymentOptions[index];
  logAudit("repayment-options", "Selected option: " + state.selectedOption.label);
  renderReviewConfirm();
  showScreen("review-confirm");
}

function noSuitableOption() {
  state.referralReason = "No suitable repayment option available";
  logAudit("repayment-options", "Routed to agent: no suitable repayment option");
  recordHistory("routed", "N/A");
  renderRoutedAgent();
  showScreen("routed-agent");
}

// ==========================================================================
// SCREEN 8B: PROMISE TO PAY
// ==========================================================================

function submitPTP() {
  var amountInput = document.getElementById("ptp-amount");
  var dateInput = document.getElementById("ptp-date");
  var errorEl = document.getElementById("ptp-error");
  var amount = parseFloat(amountInput.value);
  var dateValue = dateInput.value;

  if (!amount || amount <= 0) {
    errorEl.textContent = "Please enter a promise amount greater than zero.";
    errorEl.classList.remove("hidden");
    return;
  }
  if (!dateValue) {
    errorEl.textContent = "Please select a payment date.";
    errorEl.classList.remove("hidden");
    return;
  }
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var chosenDate = new Date(dateValue);
  if (chosenDate < today) {
    errorEl.textContent = "Please select a payment date that is today or in the future.";
    errorEl.classList.remove("hidden");
    return;
  }

  errorEl.classList.add("hidden");
  state.ptpDetails = { amount: amount, date: dateValue };
  logAudit("ptp", "Promise to pay submitted: £" + amount.toFixed(2) + " on " + dateValue);
  renderReviewConfirm();
  showScreen("review-confirm");
}

// ==========================================================================
// SCREEN 9: REVIEW AND CONFIRM
// ==========================================================================

function renderReviewConfirm() {
  var html = "";
  if (state.selectedJourney === "arrangement") {
    var option = state.selectedOption;
    html = '<div class="data-row"><span>Monthly amount</span><strong>£' + option.amount.toFixed(2) + "</strong></div>" +
      '<div class="data-row"><span>Frequency</span><strong>' + option.frequency + "</strong></div>" +
      '<div class="data-row"><span>Duration</span><strong>' + option.duration + "</strong></div>";
  } else {
    var ptp = state.ptpDetails;
    html = '<div class="data-row"><span>Promise amount</span><strong>£' + ptp.amount.toFixed(2) + "</strong></div>" +
      '<div class="data-row"><span>Payment date</span><strong>' + ptp.date + "</strong></div>";
  }
  document.getElementById("review-confirm-content").innerHTML = html;
}

function goBackFromReview() {
  if (state.selectedJourney === "arrangement") {
    renderRepaymentOptions();
    showScreen("repayment-options");
  } else {
    showScreen("ptp");
  }
}

function confirmSelection() {
  var timestamp = new Date().toISOString();
  var details = state.selectedJourney === "arrangement" ? state.selectedOption.label :
    "£" + state.ptpDetails.amount.toFixed(2) + " on " + state.ptpDetails.date;

  state.confirmation = { timestamp: timestamp, type: state.selectedJourney, details: details };
  logAudit("review-confirm", "Customer confirmed: " + details);
  renderConfirmation();
  showScreen("confirmation");
}

// ==========================================================================
// SCREEN 10: CONFIRMATION / PAYMENT INSTRUCTIONS
// ==========================================================================

function renderConfirmation() {
  var label = state.selectedJourney === "arrangement" ? "Repayment arrangement" : "Promise to pay";
  var html = '<div class="data-row"><span>Journey type</span><strong>' + label + "</strong></div>" +
    '<div class="data-row"><span>Details</span><strong>' + state.confirmation.details + "</strong></div>" +
    '<div class="data-row"><span>Confirmed at</span><strong>' + state.confirmation.timestamp + "</strong></div>";
  document.getElementById("confirmation-content").innerHTML = html;
}

function finishJourney() {
  state.outcome = "completed";
  logAudit("confirmation", "Journey completed");
  recordHistory("completed", state.confirmation.details);
  resetState();
  showScreen("landing");
}

// ==========================================================================
// SCREEN 11: ROUTED TO AGENT
// ==========================================================================

function renderRoutedAgent() {
  var reason = state.referralReason;
  var copy = referralReasonCopy[reason] || "Your case requires support from our collections team.";
  document.getElementById("routed-agent-content").innerHTML =
    '<p class="message message-error">' + copy + "</p>" +
    "<p>A member of our collections team will pick up your case with the context already captured, so you " +
    "will not need to repeat information you have already provided.</p>";
}

// ==========================================================================
// SCREEN 12: AGENT HANDOFF VIEW
// ==========================================================================

function renderAgentHandoff() {
  var record = state.customerId ? mockCustomers[state.customerId] : null;
  var html = '<div class="data-row"><span>Customer identifier</span><strong>' + (state.customerId || "Not verified") + "</strong></div>";

  if (record && record.hasAccountData && state.verification && state.verification.result === "success") {
    html += '<div class="data-row"><span>Account context</span><strong>' + record.account.product + ", £" + record.account.balance.toFixed(2) + " balance, " + record.account.status + "</strong></div>";
  } else {
    html += '<div class="data-row"><span>Account context</span><strong>Not available (verification did not permit access)</strong></div>';
  }

  html += '<div class="data-row"><span>Journey selected</span><strong>' + (state.selectedJourney || "N/A") + "</strong></div>";
  html += '<div class="data-row"><span>Completed portal steps</span><strong>' + (state.auditLog.map(function (e) { return e.action; }).join("; ") || "None") + "</strong></div>";
  html += '<div class="data-row"><span>Referral reason</span><strong>' + (state.referralReason || "N/A") + "</strong></div>";
  html += '<div class="data-row"><span>Eligibility outcome</span><strong>' + (state.eligibilityResult ? (state.eligibilityResult.eligible ? "Eligible" : "Ineligible: " + state.eligibilityResult.reason) : "Not assessed") + "</strong></div>";
  html += '<div class="data-row"><span>Timestamp</span><strong>' + new Date().toISOString() + "</strong></div>";

  document.getElementById("agent-handoff-content").innerHTML = html;
}

// ==========================================================================
// SCREEN 13: ABANDONED JOURNEY
// ==========================================================================

function leaveJourney(stage) {
  state.outcome = "abandoned";
  state.lastCompletedStage = stage;
  logAudit(stage, "Customer left the journey");
  recordHistory("abandoned", "N/A");
  showScreen("abandoned");
}

// ==========================================================================
// SCREEN 14: AUDIT / JOURNEY REVIEW
// ==========================================================================

function renderAuditTable() {
  var rows = journeyHistory.map(function (row) {
    return "<tr><td>" + row.caseRef + "</td><td>" + row.journeyType + "</td><td>" + row.keyActions +
      "</td><td>" + row.timestamp + "</td><td>" + row.outcome + "</td><td>" + row.confirmedDetails + "</td></tr>";
  }).join("");

  document.getElementById("audit-table-content").innerHTML =
    '<table class="audit-table"><thead><tr>' +
    "<th>Case reference</th><th>Journey type</th><th>Key actions</th><th>Timestamp</th><th>Outcome</th><th>Confirmed details</th>" +
    "</tr></thead><tbody>" + rows + "</tbody></table>";
}

// ==========================================================================
// INITIALISATION
// ==========================================================================

document.addEventListener("DOMContentLoaded", function () {
  resetState();

  // re-render dynamic screens whenever they become active, so nav links (e.g. audit from landing) stay fresh
  var originalShowScreen = showScreen;
  showScreen = function (id) {
    originalShowScreen(id);
    if (id === "agent-handoff") {
      renderAgentHandoff();
    } else if (id === "audit") {
      renderAuditTable();
    }
  };

  showScreen("landing");
});
