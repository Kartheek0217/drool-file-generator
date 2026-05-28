const $ = (id) => document.getElementById(id)

const STORAGE_KEY = "drools_drl_generator_v1"

const uid = () => {
  const part = Math.random().toString(16).slice(2)
  return `${Date.now().toString(16)}_${part}`
}

const deepClone = (obj) => JSON.parse(JSON.stringify(obj))

const sampleProject = () => ({
  packageName: "com.intellect.overdraftms.drools",
  fileName: "interest-calculation.drl",
  imports: [
    "java.util.Calendar",
    "com.intellect.overdraftms.service.dto.DroolsInterestCalculationDTO",
  ],
  rules: [
    {
      id: uid(),
      name: "Initialize and Apply Offsets",
      dialect: "java",
      whenBlock: `$dto : DroolsInterestCalculationDTO()`,
      thenBlock: `$dto.setBaseOffset(12.0);
$dto.setBasePenalOffset(2.0);
$dto.setBaseIodOffset(3.0);
double applicableRoi = 12.0;
double penaltyRoi = 2.0;
double iodRoi = 3.0;
int tenureCriteria = 0;
if($dto.getDueDate() == null){
\tCalendar calendar = Calendar.getInstance();
\tcalendar.setTime($dto.getDepositDate());
\tcalendar.add(Calendar.MONTH, $dto.getTenureInMonths());
\tcalendar.add(Calendar.DAY_OF_MONTH, $dto.getTenureInDays());
\t$dto.setDueDate(calendar.getTime());
}
Calendar startCal = Calendar.getInstance();
startCal.setTime($dto.getDepositDate());
startCal.set(Calendar.HOUR_OF_DAY, 0);
startCal.set(Calendar.MINUTE, 0);
startCal.set(Calendar.SECOND, 0);
startCal.set(Calendar.MILLISECOND, 0);
Calendar endCal = Calendar.getInstance();
endCal.setTime($dto.getDueDate());
endCal.set(Calendar.HOUR_OF_DAY, 0);
endCal.set(Calendar.MINUTE, 0);
endCal.set(Calendar.SECOND, 0);
endCal.set(Calendar.MILLISECOND, 0);
long diffMillis = endCal.getTimeInMillis() - startCal.getTimeInMillis();
tenureCriteria = (int) (diffMillis / (24 * 60 * 60 * 1000));
if($dto.getGenderCriteria() != null && $dto.getGenderCriteria() == 1){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setGenderOffset(1.0);
\t$dto.setGenderPenalOffset(1.0);
\t$dto.setGenderIodOffset(1.0);
}

if($dto.getAgeCriteria() != null && $dto.getAgeCriteria() >= 18.0 && $dto.getAgeCriteria() <= 50.0){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setAgeOffset(1.0);
\t$dto.setAgePenalOffset(1.0);
\t$dto.setAgeIodOffset(1.0);
}

if($dto.getCasteCriteria() != null && $dto.getCasteCriteria() == 9){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setCasteOffset(1.0);
\t$dto.setCastePenalOffset(1.0);
\t$dto.setCasteIodOffset(1.0);
}

if($dto.getDisabilityCriteria() != null && $dto.getDisabilityCriteria() == 1){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setDisabilityOffset(1.0);
\t$dto.setDisabilityPenalOffset(1.0);
\t$dto.setDisabilityIodOffset(1.0);
}

if(tenureCriteria >= 1.0 && tenureCriteria <= 20.0){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setTenureOffset(1.0);
\t$dto.setTenurePenalOffset(1.0);
\t$dto.setTenureIodOffset(1.0);
}

if($dto.getStaffCriteria() != null && $dto.getStaffCriteria() == 1){
\tapplicableRoi -= 1.0;
\tpenaltyRoi -= 1.0;
\tiodRoi -= 1.0;
\t$dto.setStaffOffset(1.0);
\t$dto.setStaffPenalOffset(1.0);
\t$dto.setStaffIodOffset(1.0);
}

$dto.setApplicableRoi(applicableRoi);
$dto.setApplicablePenaltyRoi(penaltyRoi);
$dto.setApplicableIodOffset(iodRoi);`,
    },
  ],
  selectedRuleId: null,
})

const blankRule = () => ({
  id: uid(),
  name: "",
  dialect: "java",
  whenBlock: `$dto : DroolsInterestCalculationDTO()`,
  thenBlock: "",
})

const normalizeFileName = (v) => {
  const raw = (v || "").trim()
  if (!raw) return "rules.drl"
  if (raw.toLowerCase().endsWith(".drl")) return raw
  return `${raw}.drl`
}

const normalizePackage = (v) => (v || "").trim().replace(/;+\s*$/, "")

const normalizeImportLine = (line) => {
  const raw = (line || "").trim()
  if (!raw) return null
  if (raw.startsWith("import ")) {
    const noSemi = raw.replace(/;+\s*$/, "")
    return `${noSemi};`
  }
  const noSemi = raw.replace(/;+\s*$/, "")
  return `import ${noSemi};`
}

const indentBlock = (text, prefix) => {
  const raw = (text || "").replace(/\r\n/g, "\n")
  if (!raw.trim()) return ""
  return raw
    .split("\n")
    .map((line) => (line.trim().length ? `${prefix}${line}` : line))
    .join("\n")
}

const generateDrl = (project) => {
  const pkg = normalizePackage(project.packageName)
  const imports = (project.imports || [])
    .map(normalizeImportLine)
    .filter(Boolean)

  const headerParts = []
  if (pkg) headerParts.push(`package ${pkg};`)
  if (imports.length) headerParts.push(imports.join("\n"))

  const rules = (project.rules || []).map((r) => {
    const name = (r.name || "").trim()
    const dialect = (r.dialect || "java").trim() || "java"
    const whenBlock = indentBlock(r.whenBlock, "\t")
    const thenBlock = indentBlock(r.thenBlock, "\t")

    const lines = []
    lines.push(`rule "${name || "Unnamed rule"}"`)
    lines.push(`dialect "${dialect}"`)
    lines.push("when")
    if (whenBlock) lines.push(whenBlock)
    lines.push("then")
    if (thenBlock) lines.push(thenBlock)
    lines.push("end")
    return lines.join("\n")
  })

  const header = headerParts.length ? `${headerParts.join("\n\n")}\n\n` : ""
  const body = rules.join("\n\n")
  return `${header}${body}`.replace(/\s+$/, "")
}

const validateProject = (project) => {
  const errors = []
  const warns = []
  if (!normalizePackage(project.packageName)) errors.push("Package is required.")
  if (!project.rules?.length) errors.push("Add at least one rule.")
  ;(project.rules || []).forEach((r, idx) => {
    if (!(r.name || "").trim()) errors.push(`Rule ${idx + 1} is missing a name.`)
    if (!(r.whenBlock || "").trim()) warns.push(`Rule ${idx + 1}: when block is empty.`)
    if (!(r.thenBlock || "").trim()) warns.push(`Rule ${idx + 1}: then block is empty.`)
  })
  return { errors, warns }
}

const loadState = () => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const saveState = (project) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project))
}

const app = (() => {
  const saved = loadState()
  const base = saved && saved.rules ? saved : sampleProject()
  const state = deepClone(base)
  if (!state.rules?.length) state.rules = [blankRule()]
  if (!state.selectedRuleId) state.selectedRuleId = state.rules[0].id

  let activeTab = "when"
  let saveTimer = null

  const scheduleSave = () => {
    if (saveTimer) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => saveState(state), 250)
  }

  const currentRule = () => state.rules.find((r) => r.id === state.selectedRuleId) || null

  const setTab = (tab) => {
    activeTab = tab
    $("tabWhen").classList.toggle("isActive", tab === "when")
    $("tabThen").classList.toggle("isActive", tab === "then")
    $("tabWhen").setAttribute("aria-selected", tab === "when" ? "true" : "false")
    $("tabThen").setAttribute("aria-selected", tab === "then" ? "true" : "false")
    $("whenBlock").classList.toggle("isHidden", tab !== "when")
    $("thenBlock").classList.toggle("isHidden", tab !== "then")
  }

  const renderRules = () => {
    const root = $("ruleList")
    root.innerHTML = ""
    state.rules.forEach((r, idx) => {
      const item = document.createElement("div")
      item.className = `ruleItem${r.id === state.selectedRuleId ? " isActive" : ""}`
      item.setAttribute("role", "listitem")
      item.addEventListener("click", () => {
        state.selectedRuleId = r.id
        renderAll()
        scheduleSave()
      })

      const meta = document.createElement("div")
      meta.className = "ruleMeta"
      const title = document.createElement("div")
      title.className = "ruleTitle"
      title.textContent = (r.name || "").trim() || "Untitled"
      const sub = document.createElement("div")
      sub.className = "ruleSub"
      sub.textContent = `#${idx + 1} • dialect ${r.dialect || "java"}`
      meta.appendChild(title)
      meta.appendChild(sub)

      const btns = document.createElement("div")
      btns.className = "ruleButtons"

      const mkBtn = (text, titleText, onClick, extraClass) => {
        const b = document.createElement("button")
        b.type = "button"
        b.className = `iconBtn${extraClass ? ` ${extraClass}` : ""}`
        b.textContent = text
        b.title = titleText
        b.addEventListener("click", (e) => {
          e.stopPropagation()
          onClick()
        })
        return b
      }

      btns.appendChild(
        mkBtn("↑", "Move up", () => {
          if (idx === 0) return
          const tmp = state.rules[idx - 1]
          state.rules[idx - 1] = state.rules[idx]
          state.rules[idx] = tmp
          renderAll()
          scheduleSave()
        })
      )
      btns.appendChild(
        mkBtn("↓", "Move down", () => {
          if (idx === state.rules.length - 1) return
          const tmp = state.rules[idx + 1]
          state.rules[idx + 1] = state.rules[idx]
          state.rules[idx] = tmp
          renderAll()
          scheduleSave()
        })
      )
      btns.appendChild(
        mkBtn("⧉", "Duplicate", () => {
          const copy = deepClone(r)
          copy.id = uid()
          copy.name = copy.name ? `${copy.name} (copy)` : "Untitled (copy)"
          state.rules.splice(idx + 1, 0, copy)
          state.selectedRuleId = copy.id
          renderAll()
          scheduleSave()
        })
      )
      btns.appendChild(
        mkBtn("×", "Delete", () => {
          if (state.rules.length === 1) {
            state.rules = [blankRule()]
            state.selectedRuleId = state.rules[0].id
          } else {
            const toSelect = state.rules[idx - 1] || state.rules[idx + 1]
            state.rules = state.rules.filter((x) => x.id !== r.id)
            state.selectedRuleId = toSelect?.id || state.rules[0].id
          }
          renderAll()
          scheduleSave()
        }, "danger")
      )

      item.appendChild(meta)
      item.appendChild(btns)
      root.appendChild(item)
    })
  }

  const renderEditor = () => {
    const r = currentRule()
    const disabled = !r
    $("editorCard").style.opacity = disabled ? "0.6" : "1"
    $("ruleName").disabled = disabled
    $("dialect").disabled = disabled
    $("whenBlock").disabled = disabled
    $("thenBlock").disabled = disabled
    if (!r) return
    $("ruleName").value = r.name || ""
    $("dialect").value = r.dialect || "java"
    $("whenBlock").value = r.whenBlock || ""
    $("thenBlock").value = r.thenBlock || ""
  }

  const renderHeader = () => {
    $("packageName").value = state.packageName || ""
    $("fileName").value = normalizeFileName(state.fileName)
    $("imports").value = (state.imports || []).join("\n")
  }

  const renderOutput = () => {
    const drl = generateDrl(state)
    $("preview").textContent = drl

    const { errors, warns } = validateProject(state)
    const alerts = $("alerts")
    alerts.innerHTML = ""

    const addAlert = (kind, text) => {
      const d = document.createElement("div")
      d.className = `alert ${kind}`
      d.textContent = text
      alerts.appendChild(d)
    }

    if (errors.length) errors.forEach((t) => addAlert("bad", t))
    if (!errors.length && warns.length) warns.forEach((t) => addAlert("warn", t))
    if (!errors.length && !warns.length) addAlert("good", "Looks good. Ready to download.")

    $("btnDownload").disabled = errors.length > 0
    return drl
  }

  const renderAll = () => {
    renderHeader()
    renderRules()
    renderEditor()
    renderOutput()
    setTab(activeTab)
  }

  const wire = () => {
    $("btnAddRule").addEventListener("click", () => {
      const r = blankRule()
      state.rules.push(r)
      state.selectedRuleId = r.id
      renderAll()
      scheduleSave()
    })

    $("btnLoadSample").addEventListener("click", () => {
      const s = sampleProject()
      state.packageName = s.packageName
      state.fileName = s.fileName
      state.imports = s.imports
      state.rules = s.rules
      state.selectedRuleId = s.rules[0].id
      renderAll()
      scheduleSave()
    })

    $("btnReset").addEventListener("click", () => {
      const reset = {
        packageName: "",
        fileName: "rules.drl",
        imports: [],
        rules: [blankRule()],
        selectedRuleId: null,
      }
      state.packageName = reset.packageName
      state.fileName = reset.fileName
      state.imports = reset.imports
      state.rules = reset.rules
      state.selectedRuleId = state.rules[0].id
      renderAll()
      scheduleSave()
    })

    $("packageName").addEventListener("input", (e) => {
      state.packageName = e.target.value
      renderOutput()
      scheduleSave()
    })

    $("fileName").addEventListener("input", (e) => {
      state.fileName = e.target.value
      $("fileName").value = normalizeFileName(state.fileName)
      renderOutput()
      scheduleSave()
    })

    $("imports").addEventListener("input", (e) => {
      const lines = (e.target.value || "")
        .replace(/\r\n/g, "\n")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean)
      state.imports = lines
      renderOutput()
      scheduleSave()
    })

    $("ruleName").addEventListener("input", (e) => {
      const r = currentRule()
      if (!r) return
      r.name = e.target.value
      renderRules()
      renderOutput()
      scheduleSave()
    })

    $("dialect").addEventListener("change", (e) => {
      const r = currentRule()
      if (!r) return
      r.dialect = e.target.value
      renderRules()
      renderOutput()
      scheduleSave()
    })

    $("whenBlock").addEventListener("input", (e) => {
      const r = currentRule()
      if (!r) return
      r.whenBlock = e.target.value
      renderOutput()
      scheduleSave()
    })

    $("thenBlock").addEventListener("input", (e) => {
      const r = currentRule()
      if (!r) return
      r.thenBlock = e.target.value
      renderOutput()
      scheduleSave()
    })

    $("tabWhen").addEventListener("click", () => setTab("when"))
    $("tabThen").addEventListener("click", () => setTab("then"))

    $("btnCopy").addEventListener("click", async () => {
      const text = $("preview").textContent || ""
      try {
        await navigator.clipboard.writeText(text)
        const original = $("btnCopy").textContent
        $("btnCopy").textContent = "Copied"
        window.setTimeout(() => ($("btnCopy").textContent = original), 800)
      } catch {
        const sel = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents($("preview"))
        sel.removeAllRanges()
        sel.addRange(range)
        document.execCommand("copy")
        sel.removeAllRanges()
      }
    })

    $("btnDownload").addEventListener("click", () => {
      const { errors } = validateProject(state)
      if (errors.length) return
      const drl = generateDrl(state)
      const blob = new Blob([drl], { type: "text/plain;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = normalizeFileName(state.fileName)
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 500)
    })
  }

  return { renderAll, wire }
})()

app.wire()
app.renderAll()
