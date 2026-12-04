(() => {
  const KEY = 'classpuente.pendingPlan';
  const OPERATION_KEY = 'classpuente.pendingOperation';
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  const incoming = hash.get('classpuente');
  if (incoming) {
    const plan = decode(incoming);
    if (plan && validPlan(plan)) {
      sessionStorage.setItem(KEY, JSON.stringify(plan));
      history.replaceState(null, '', location.pathname + location.search);
      confirmOnCourse(plan);
    } else notice('Não consegui ler o plano enviado pelo ClassPuente.', true);
    return;
  }

  const stored = readStored();
  const editParams = new URLSearchParams(location.search);
  const operation = readOperation();
  if (stored && operation?.phase === 'duplicating' && /\/course\/view\.php$/i.test(location.pathname)) {
    continueAfterDuplication(stored, operation);
  } else if (stored && operation?.phase === 'editing' && /\/course\/modedit\.php$/i.test(location.pathname) && editParams.get('update') === operation.cmid) {
    fillActivityForm(stored);
  } else if (stored && /\/course\/modedit\.php$/i.test(location.pathname) && editParams.get('add') === 'lti' && !editParams.has('update')) {
    fillActivityForm(stored);
  } else if (/\/course\/modedit\.php$/i.test(location.pathname) && editParams.get('update')) {
    offerLegacyMigration(editParams.get('update'));
  }

  function decode(value) {
    try {
      const base = value.replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch { return null; }
  }

  function validPlan(plan) {
    try {
      const course = new URL(plan.target.courseUrl);
      const lesson = new URL(plan.resource.lessonUrl);
      const launch = new URL(plan.resource.lti?.launchUrl || plan.resource.classnotlibro?.launchUrl);
      const authorization = plan.resource.authorization;
      const periodEndValid = !plan.resource.classnotlibro?.enabled || /^\d{4}-\d{2}-\d{2}$/.test(plan.resource.retention?.periodEnd || '');
      const authorizationValid = !plan.resource.classnotlibro?.enabled || (authorization?.app === 'classnotlibro' && authorization?.capability === 'notebook.enable' && /^[A-Za-z0-9._:-]{6,160}$/.test(authorization?.resourceId || '') && !authorization?.grantToken);
      return course.hostname === location.hostname && course.protocol === 'https:' && lesson.protocol === 'https:' && launch.protocol === 'https:' && authorizationValid && periodEndValid;
    } catch { return false; }
  }

  function readStored() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { return null; }
  }

  function readOperation() {
    try { return JSON.parse(sessionStorage.getItem(OPERATION_KEY) || 'null'); } catch { return null; }
  }

  function confirmOnCourse(plan) {
    const section = findSection(plan.target.section);
    modal({
      title: 'ClassPuente vai preparar esta atividade',
      html: `<p><b>${escapeHtml(plan.target.title)}</b></p><dl><dt>Sala</dt><dd>${escapeHtml(document.querySelector('h1')?.textContent?.trim() || location.href)}</dd><dt>Seção</dt><dd>${escapeHtml(plan.target.section || 'Geral')}</dd><dt>Publicação</dt><dd>${escapeHtml(plan.resource.lessonUrl)}</dd><dt>Visibilidade</dt><dd>Oculta para os estudantes</dd></dl><p class="cp-safe">Nenhuma senha será lida. A atividade permanecerá oculta até você decidir liberá-la.</p>`,
      primary: 'Continuar e preencher',
      onPrimary: async () => {
        const courseId = new URL(plan.target.courseUrl).searchParams.get('id');
        const sectionNumber = sectionNumberOf(section);
        if (!courseId) return notice('Não encontrei o número desta Sala Moodle.', true);
        const launchUrl = plan.resource.lti?.launchUrl || plan.resource.classnotlibro?.launchUrl;
        const typeId = await findCourseToolTypeId(courseId, launchUrl);
        if (!typeId) return notice('Não encontrei neste curso uma ferramenta LTI já configurada para o ClassNotlibro. Abra Mais → Ferramentas externas LTI e confira a ferramenta do curso.', true);
        const template = await findCourseToolTemplate(typeId, sectionNumber);
        if (!template) return notice('Encontrei a ferramenta do ClassNotlibro, mas não uma atividade-modelo oculta que possa ser duplicada com segurança neste curso.', true);
        const existingIds = courseModuleIds();
        sessionStorage.setItem(OPERATION_KEY, JSON.stringify({ phase: 'duplicating', templateId: template.cmid, existingIds }));
        location.href = template.duplicateUrl;
      },
    });
  }

  async function findCourseToolTemplate(typeId, sectionNumber) {
    const modules = [...document.querySelectorAll('li.modtype_lti[data-id], .modtype_lti[data-id]')]
      .filter((element, index, all) => all.findIndex(item => item.dataset.id === element.dataset.id) === index);
    const ordered = [...modules.filter(module => module.closest('[data-sectionid]')?.dataset?.number === String(sectionNumber)), ...modules];
    for (const module of ordered) {
      const cmid = module.dataset.id;
      const duplicate = module.querySelector(`a[data-action="cmDuplicate"][href*="duplicate=${cmid}"]`)
        || document.querySelector(`a[data-action="cmDuplicate"][href*="duplicate=${cmid}"]`);
      if (!cmid || !duplicate) continue;
      try {
        const response = await fetch(`${location.origin}/course/modedit.php?update=${encodeURIComponent(cmid)}`, { credentials: 'same-origin' });
        if (!response.ok) continue;
        const document = new DOMParser().parseFromString(await response.text(), 'text/html');
        const configuredType = document.querySelector('[name="typeid"]')?.value || '';
        const visible = document.querySelector('[name="visible"]')?.value;
        if (configuredType === String(typeId) && visible === '0') return { cmid, duplicateUrl: duplicate.href };
      } catch {}
    }
    return null;
  }

  function courseModuleIds() {
    return [...new Set([...document.querySelectorAll('[data-id].modtype_lti, [data-for="cm"][data-id]')].map(item => item.dataset.id).filter(Boolean))];
  }

  async function continueAfterDuplication(plan, operation) {
    let created = '';
    for (let attempt = 0; attempt < 20 && !created; attempt += 1) {
      created = courseModuleIds().find(id => !operation.existingIds.includes(id)) || '';
      if (!created) await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!created) return notice('O Moodle não informou qual atividade foi duplicada. A cópia não será alterada automaticamente.', true);
    sessionStorage.setItem(OPERATION_KEY, JSON.stringify({ phase: 'editing', cmid: created }));
    location.href = `${location.origin}/course/modedit.php?update=${encodeURIComponent(created)}`;
  }

  async function findCourseToolTypeId(courseId, launchUrl) {
    try {
      const listResponse = await fetch(`${location.origin}/mod/lti/coursetools.php?id=${encodeURIComponent(courseId)}`, { credentials: 'same-origin' });
      if (!listResponse.ok) return '';
      const listDocument = new DOMParser().parseFromString(await listResponse.text(), 'text/html');
      const candidates = [...listDocument.querySelectorAll('a[href*="coursetooledit.php"][href*="typeid="]')]
        .map(link => new URL(link.getAttribute('href'), location.origin))
        .filter((url, index, urls) => urls.findIndex(item => item.searchParams.get('typeid') === url.searchParams.get('typeid')) === index);
      for (const candidate of candidates) {
        const response = await fetch(candidate.href, { credentials: 'same-origin' });
        if (!response.ok) continue;
        const document = new DOMParser().parseFromString(await response.text(), 'text/html');
        const configured = document.querySelector('#id_lti_toolurl, [name="lti_toolurl"], #id_toolurl, [name="toolurl"]')?.value || '';
        if (sameUrl(configured, launchUrl)) return candidate.searchParams.get('typeid') || '';
      }
    } catch {}
    return '';
  }

  function sameUrl(left, right) {
    try {
      const a = new URL(left); const b = new URL(right);
      return a.origin === b.origin && a.pathname.replace(/\/$/, '') === b.pathname.replace(/\/$/, '');
    } catch { return false; }
  }

  function findSection(label) {
    const wanted = normalize(label || 'Geral');
    const sections = [...document.querySelectorAll('[data-sectionid], li.section, section.course-section')];
    return sections.find(section => normalize(section.querySelector('.sectionname, h2, h3, [data-region="sectionname"]')?.textContent || '') === wanted)
      || sections.find(section => normalize(section.textContent || '').includes(wanted))
      || sections[0] || null;
  }

  function sectionNumberOf(section) {
    if (!section) return 0;
    const raw = section.dataset?.number || section.dataset?.sectionnumber || section.id?.match(/section-(\d+)/)?.[1] || '0';
    return Number.isFinite(Number(raw)) ? Number(raw) : 0;
  }

  async function fillActivityForm(plan) {
    const name = field(['#id_name', '[name="name"]']);
    const toolUrl = field(['#id_toolurl', '[name="toolurl"]']);
    const custom = field(['#id_customparameters', '[name="customparameters"]', '#id_instructorcustomparameters', '[name="instructorcustomparameters"]']);
    if (!name) return notice('Esta versão do formulário Moodle ainda não é reconhecida pela Extensão ClassPuente. Nada foi salvo.', true);

    setValue(name, plan.target.title);
    const activity = plan.resource.activity || {
      type: plan.resource.classnotlibro?.enabled ? 'classnotlibro' : 'aula',
      id: plan.source?.lessonId || '', contentUrl: plan.resource.lessonUrl,
      contentVersion: plan.source?.contentVersion || '', graded: false, maxScore: 0, attemptLimit: 0,
    };
    const launchUrl = plan.resource.lti?.launchUrl || plan.resource.classnotlibro?.launchUrl;
    if (toolUrl) setValue(toolUrl, launchUrl);
    if (custom) {
      const params = [
        ['tool_type', activity.type], ['activity_id', activity.id], ['content_url', activity.contentUrl],
        ['content_version', activity.contentVersion || ''], ['graded', activity.graded ? '1' : '0'],
        ['max_score', activity.graded ? activity.maxScore : 0], ['attempt_limit', activity.attemptLimit || 0],
      ];
      if (activity.type === 'classnotlibro') {
        let issued;
        try { issued = await requestActivityAuthorization(plan.resource.authorization.resourceId); }
        catch (error) { return notice(`Não foi possível autorizar esta atividade no ClassClavis: ${error.message || error}`, true); }
        params.push(['lesson_url', activity.contentUrl], ['period_end', plan.resource.retention.periodEnd], ['class_activity_id', issued.resourceId], ['classclavis_grant', issued.grantToken]);
      }
      setValue(custom, params.map(([key, value]) => `${key}=${value}`).join('\n'));
    }

    const container = field(['#id_launchcontainer', '[name="launchcontainer"]']);
    if (container?.tagName === 'SELECT') selectByText(container, ['nova janela', 'new window']);
    const visible = field(['#id_visible', '[name="visible"]']);
    if (visible) setValue(visible, '0');

    const submit = field(['#id_submitbutton2', '[name="submitbutton2"]', '#id_submitbutton', '[name="submitbutton"]']);
    modal({
      title: 'Revise e confirme a criação',
      html: `<p>O ClassPuente preencheu o formulário. Confira abaixo antes de criar:</p><dl><dt>Nome</dt><dd>${escapeHtml(plan.target.title)}</dd><dt>Tipo</dt><dd>${escapeHtml(activity.type)}</dd><dt>Conteúdo</dt><dd>${escapeHtml(activity.contentUrl)}</dd><dt>Nota</dt><dd>${activity.graded ? escapeHtml(String(activity.maxScore)) + ' ponto(s)' : 'Não avaliativa'}</dd><dt>Fim do período</dt><dd>${activity.type === 'classnotlibro' ? escapeHtml(plan.resource.retention.periodEnd) : 'Não aplicável'}</dd><dt>Abertura</dt><dd>Nova janela</dd><dt>Visibilidade</dt><dd>Oculta</dd><dt>ClassClavis</dt><dd>${activity.type === 'classnotlibro' ? 'Atividade autorizada' : 'Não aplicável'}</dd></dl><p class="cp-safe">Ao confirmar, o Moodle salvará a atividade. Ela ainda não ficará disponível aos estudantes.</p>`,
      primary: 'Criar atividade oculta',
      onPrimary: () => {
        if (!submit) return notice('O formulário foi preenchido, mas o botão de salvar não foi reconhecido. Revise e salve manualmente.', true);
        sessionStorage.removeItem(KEY);
        sessionStorage.removeItem(OPERATION_KEY);
        submit.click();
      },
    });
  }

  function requestActivityAuthorization(resourceId) {
    return new Promise((resolve, reject) => chrome.runtime.sendMessage({ type: 'issue-activity-authorization', resourceId }, (response) => {
      const error = chrome.runtime.lastError?.message;
      if (error || !response?.ok) reject(new Error(error || response?.error || 'activity_authorization_failed'));
      else resolve(response.authorization);
    }));
  }

  function offerLegacyMigration(cmid) {
    const custom = field(['#id_customparameters', '[name="customparameters"]', '#id_instructorcustomparameters', '[name="instructorcustomparameters"]']);
    if (!custom) return;
    const current = String(custom.value || '');
    const hasActivityId = /(?:^|\s)class_activity_id\s*=/m.test(current);
    const hasGrant = /(?:^|\s)classclavis_grant\s*=/m.test(current);
    const periodMatch = current.match(/(?:^|\s)period_end\s*=\s*([^\s]+)/m);
    const existingPeriodEnd = periodMatch?.[1] || '';
    const hasValidPeriodEnd = isIsoDate(existingPeriodEnd);
    if (hasActivityId && hasGrant && hasValidPeriodEnd) return;
    if (hasActivityId !== hasGrant) return notice('Esta atividade possui uma autorização ClassClavis incompleta. Nada foi alterado; revise os parâmetros antes de migrar.', true);

    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'classpuente-migrate-legacy';
    button.textContent = hasActivityId && hasGrant ? 'Adicionar data com ClassPuente' : 'Migrar atividade com ClassPuente';
    button.style.cssText = 'display:block;margin:10px 0;padding:10px 14px;border:0;border-radius:9px;background:#0e6b4f;color:#fff;font-weight:800;cursor:pointer';
    custom.insertAdjacentElement('afterend', button);
    button.onclick = () => modal({
      title: 'Migrar atividade legada',
      html: `<p>O ClassPuente acrescentará ${hasActivityId && hasGrant ? 'somente a data oficial de encerramento' : 'a autorização e a data oficial de encerramento'} ao campo de parâmetros personalizados.</p><label for="cp-period-end"><b>Fim do período letivo</b></label><input id="cp-period-end" type="date" value="${escapeHtml(existingPeriodEnd)}" required style="display:block;width:100%;margin:7px 0 14px;padding:10px;border:1px solid #aab8b2;border-radius:8px"><p class="cp-safe">Nome, conteúdo, notas, visibilidade e os parâmetros existentes serão preservados. Nada será salvo sem sua confirmação no formulário Moodle.</p>`,
      primary: 'Preparar migração',
      onPrimary: async () => {
        const periodEnd = document.getElementById('cp-period-end')?.value || '';
        if (!isIsoDate(periodEnd)) return notice('Informe uma data válida no formato AAAA-MM-DD.', true);
        button.disabled = true;
        let issued = null;
        if (!hasActivityId && !hasGrant) {
          const host = location.hostname.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const resourceId = `classnotlibro:${host}:cm-${cmid}`;
          try { issued = await requestActivityAuthorization(resourceId); }
          catch (error) { button.disabled = false; return notice(`Não foi possível autorizar esta atividade no ClassClavis: ${error.message || error}`, true); }
        }
        const retainedParameters = current.split(/\r?\n/).filter(line => !/^\s*period_end\s*=/i.test(line)).join('\n').trimEnd();
        const prefix = retainedParameters ? `${retainedParameters}\n` : '';
        const authorization = issued ? `class_activity_id=${issued.resourceId}\nclassclavis_grant=${issued.grantToken}\n` : '';
        setValue(custom, `${prefix}${authorization}period_end=${periodEnd}`);
        button.remove();
        notice('Migração preparada. Revise a autorização e a data no formulário e clique em “Salvar e mostrar” para concluir; cancelar mantém a atividade legada intacta.', false);
      },
    });
  }

  function isIsoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function field(selectors) { for (const selector of selectors) { const found = document.querySelector(selector); if (found) return found; } return null; }
  function setValue(input, value) { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); }
  function selectByText(select, words) { const option = [...(select.options || [])].find(o => words.some(word => normalize(o.textContent).includes(normalize(word)))); if (option) setValue(select, option.value); }
  function normalize(value) { return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function escapeHtml(value) { return String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }

  function notice(message, error) { modal({ title: error ? 'ClassPuente precisa de atenção' : 'ClassPuente', html: `<p>${escapeHtml(message)}</p>`, primary: 'Fechar', onPrimary: () => {} }); }
  function modal({ title, html, primary, onPrimary }) {
    document.getElementById('classpuente-extension-modal')?.remove();
    const host = document.createElement('div');
    host.id = 'classpuente-extension-modal';
    host.innerHTML = `<style>#classpuente-extension-modal{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:rgba(10,24,38,.58);font:15px/1.45 system-ui,sans-serif;color:#17342c}#classpuente-extension-modal *{box-sizing:border-box}.cp-box{width:min(620px,calc(100vw - 30px));max-height:calc(100vh - 30px);overflow:auto;background:#fff;border-radius:18px;padding:26px;box-shadow:0 25px 80px rgba(0,0,0,.35)}.cp-box h2{margin:0 0 16px;font:700 27px/1.15 Georgia,serif}.cp-box dl{display:grid;grid-template-columns:110px 1fr;gap:8px 14px}.cp-box dt{font-weight:800}.cp-box dd{margin:0;overflow-wrap:anywhere}.cp-safe{padding:12px;background:#dff3ea;border-radius:10px}.cp-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:20px}.cp-actions button{border:0;border-radius:10px;padding:11px 16px;font-weight:800;cursor:pointer}.cp-cancel{background:#e7eeeb;color:#17342c}.cp-primary{background:#0e6b4f;color:#fff}.cp-credit{margin:16px -26px -26px;padding:10px 26px;background:#14213d;color:#cbd5e4;border-top:3px solid #d3b56e;font-size:10.5px;text-align:center}.cp-credit b{color:#fff}</style><div class="cp-box" role="dialog" aria-modal="true" aria-labelledby="cp-title"><h2 id="cp-title">${escapeHtml(title)}</h2>${html}<div class="cp-actions"><button class="cp-cancel" type="button">Cancelar</button><button class="cp-primary" type="button">${escapeHtml(primary)}</button></div><div class="cp-credit"><b>Extensão ClassPuente v0.6.2</b> · Prof. Rogério Bittencourt · INOVALAB — IFSC, Câmpus Florianópolis–Continente</div></div>`;
    document.documentElement.append(host);
    host.querySelector('.cp-cancel').onclick = () => host.remove();
    host.querySelector('.cp-primary').onclick = async () => {
      await onPrimary();
      if (host.isConnected) host.remove();
    };
  }
})();
