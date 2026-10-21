import {setting} from './db.mjs';

export const LEGAL_VERSION='2026-10-14.1';
export const legalAccepted=x=>x?.termsAccepted===true&&x?.privacyAccepted===true&&x?.legalVersion===LEGAL_VERSION;
export const hasLegalConsent=user=>user?.legal_consent_version===LEGAL_VERSION&&!!user.legal_consent_at;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function legalPublicConfig(ai={}){
 const base=ai.baseUrl||'';let host='';try{host=new URL(base).hostname;}catch{}
 return {version:LEGAL_VERSION,operator:process.env.LEGAL_OPERATOR_NAME||'AresW',contact:process.env.PRIVACY_CONTACT_EMAIL||'bot_ares@163.com',hostingRegion:process.env.DATA_HOSTING_REGION||'请通过隐私联系邮箱查询',backupRetentionDays:process.env.BACKUP_RETENTION_DAYS||'30',backupAutoCleanupEnabled:process.env.BACKUP_AUTO_CLEANUP_ENABLED==='true',reportRetentionDays:Number(setting('retention_days','365')),aiProvider:ai.spec?.label||'当前配置的 AI 服务商',aiHost:host||'界面展示的服务接口'};
}
export function legalPage(kind,info){
 const privacy=kind==='privacy',title=privacy?'隐私政策':'用户服务协议',body=privacy?`
 <h2>1. 谁处理你的信息</h2><p>运营者：${esc(info.operator)}（个人运营）；隐私联系邮箱：<a href="mailto:${esc(info.contact)}">${esc(info.contact)}</a>；主要服务器所在地：${esc(info.hostingRegion)}。</p>
 <h2>2. 我们处理什么、为什么处理</h2><ul>
 <li>注册及登录：邮箱、选填称呼、经不可逆哈希处理的密码、会话标识和同意记录，用于创建账号、验证身份和保护账号。未登录访客可使用基础排盘。</li>
 <li>出生信息与排盘：用户主动填写的日期、时间、性别、出生地或经纬度、时区及寒暖选择，用于历法计算和解读。普通排盘在浏览器中完成；仅在用户主动保存档案或生成 AI 报告时，相关资料才写入本站数据库。</li>
 <li>按需文案：浏览器向本站请求当前需要的模块名、概念或符号键，以取得公开解释条目。请求不携带原始生日、称呼、经纬度或完整命盘，公开文案请求不附带登录凭证。网络服务仍会处理请求地址、来源 IP 等必要运维信息；模块键可能反映你正在阅读的结构类别，不将它们用于广告画像或建立专门的个人命盘记录。</li>
 <li>分享图片与概念页：分享卡在浏览器本机生成，不自动上传、不自动发布。默认不加入称呼、生日或地点；格局、日主、图表和完整历法海报仍可能反映个人信息，请在下载和自行分享前确认。概念小课堂链接只含公开的分类与概念名，不含个人出生参数。</li>
 <li id="location-data">地点与气候：搜索地点时，地名或对应地点编号发送给 Open-Meteo 地理编码服务；查询历史气候时，出生时刻对应的 UTC 日期与坐标发送给 Open-Meteo 气象服务，历史时区换算在浏览器中完成。本站不会为这些查询建立专门的记录；第三方仍可能依其规则处理请求及网络信息。</li>
 <li>生辰档案：保存名称、出生资料及排盘设置，便于多档案使用；可在工作台修改或删除。</li>
 <li>浏览器本地设置与公开词条缓存：排盘显示偏好可保存在当前浏览器的本地存储；它不包含服务器登录密码，可通过浏览器站点数据设置清除。已阅读的公开概念条目可在浏览器缓存，便于离线重读，不含个人命盘或账号资料，可在浏览器站点数据设置中清除。账号中心的整包导出不包含仅存于浏览器的偏好与公开词条缓存。</li>
 <li>现实观察簿：用户选择记录的日期、情绪、职场变化、交易收益率及备注，用于个人时间比较。该内容在服务端加密存储，不进入 AI 提示词；管理员持有服务器密钥，故并非端到端加密。交易收益率属于可能涉及财务状况的信息，仅在你对该次记录单独主动勾选时保存，并记录同意时间；不提供将无法保存这类记录，不影响其他记录功能。请勿输入证券账号、身份证号、密码或他人的资料。</li>
 <li>AI 解读：仅在用户另行主动勾选并点击生成时，将出生数据、四柱/解读上下文和选填的提问发送到当前 AI 服务商 ${esc(info.aiProvider)}（${esc(info.aiHost)}），同时将输入和生成的报告保存在本站数据库供历史查看。AI 服务商可能依据其条款处理收到的内容；切换服务商后，界面会显示新的接收方。请勿在提问中输入不必要的敏感资料。</li>
 <li>安全与运维：必要的会话和最小化操作日志用于防滥用与故障排查。本站不以广告画像为目的使用上述资料。</li></ul>
 <h2>3. 保存位置与期限</h2><p>账号、档案和观察记录原则上保留至用户删除或注销；AI 报告按管理员当前设置最多保留 ${esc(info.reportRetentionDays)} 天，或由用户提前删除。登录会话默认最多 30 天，邮箱验证/重置链接分别最多 24 小时/30 分钟。服务器及腾讯云 COS 中的数据库备份可能在注销后继续保留。</p>${info.backupAutoCleanupEnabled?`<p>备份自动清理期限为 ${esc(info.backupRetentionDays)} 天。</p>`:`<p>历史备份不会随活动资料的删除立即清除，目前不承诺在固定期限内自动清除；你可以联系隐私邮箱提出处理请求。</p><details><summary>了解备份保留与删除方式</summary><p>计划保留期为 ${esc(info.backupRetentionDays)} 天。自动到期清理尚未启用，当前不能保证按该期限清除备份残留；活动数据库中的删除不等于历史备份同步删除。</p></details>`}<p>法律要求保存的记录以法定期限为准，期间仅作保存和必要安全保护。</p>
 <h2>4. 共享、委托与跨境</h2><p>除上述用户主动触发的 Open-Meteo 查询、AI 请求及邮件验证/找回时向 Resend 邮件服务商发送邮箱外，本站不出售个人信息。腾讯云提供服务器托管及备份存储。主要服务器位于 ${esc(info.hostingRegion)}；Open-Meteo、Resend 及可选 AI 服务可能涉及境外处理。涉及向境外提供个人信息时，适用的单独告知、同意与其他法定程序须另行落实；本页不能替代这些程序，也不表示相关程序已经完成。未开放的 AI 功能不会发送 AI 请求。</p>
 <h2>5. 安全、未成年人及自动化分析</h2><p>账号密码使用加盐哈希，会话 Cookie 设置 HttpOnly，观察簿内容使用服务端 AES-GCM 加密；正式站点使用 HTTPS。任何系统均无法保证绝对安全。本站提供的是传统文化规则与统计比较，不以自动化结果作医疗、雇佣、信贷或其他重大决定。未成年人请在监护人指导下使用；不满十四周岁用户请勿提交个人信息。目前未提供专门的监护人同意流程。</p>
 <h2>6. 你的权利</h2><p>登录后可在<a href="/account.html">账号中心</a>查看和更正称呼、导出账号资料与全部可读取的档案/观察记录/AI 报告，或注销账号。档案和观察记录亦可在对应页面逐项更正、删除。注销会立即删除活动数据库中的账号及关联记录、撤销会话；备份中的残留与处理方式见上文。也可通过 ${esc(info.contact)} 提出查阅、复制、更正、限制处理或删除请求。若拒绝请求，会说明原因及救济渠道。</p>
 <h2>7. 同意与政策更新</h2><p>注册和使用个人出生资料排盘前需主动勾选协议，默认不勾选；AI 发送需另行确认。城市搜索在搜索框旁说明数据接收方后，由你主动点击搜索或提交城市查询触发，只发送城市查询，不发送生日。公开示例不读取个人出生资料，也不代替你同意或勾选协议。你可停止使用并注销账号以撤回基于同意的后续处理。重大处理目的、方式或接收方变化时，我们会重新告知并在依法需要时重新取得同意。本版日期：${LEGAL_VERSION}。</p>`:`
 <h2>1. 服务与适用范围</h2><p>本服务由 ${esc(info.operator)} 个人运营，为中国传统命理文化的数字体验，包括访客排盘、注册后的档案/观察簿及可选 AI 解读。联系邮箱：<a href="mailto:${esc(info.contact)}">${esc(info.contact)}</a>。</p>
 <h2>2. 账号与使用</h2><p>注册须提供可接收通知的邮箱和至少六位密码，并按账号页面提示完成邮箱验证。请妥善保护账号，不冒用他人身份，不输入无权处理的第三方个人资料。用户可在账号中心修改资料、导出或注销。</p>
 <h2>3. 内容性质</h2><p>四柱、十神、格局和相关文字是传统文化模型下的解释，不是可验证的人生预测，也不构成医疗、法律、金融或投资建议。现实观察簿的相关性不能证明因果；涉及健康、工作、投资等重大决定时应依赖专业人士及真实资料。AI 可能出错，请核对计算依据。</p>
 <h2>4. 服务变化与合理使用</h2><p>我们会维护服务安全与可用性，可能调整功能、限制异常高频调用或因法律要求处理违法使用。对重大功能、付费或协议变更会提前显著通知；未经用户另行同意，不会自动开通付费服务。当前不提供付费交易。AI 功能是否开放以页面提示为准。</p>
 <h2>5. 资料权利与注销</h2><p>用户保有其主动提供资料的相应权利。账号中心提供导出、更正和注销；注销后活动数据库中账号及关联档案、观察记录、AI 报告被删除，会话失效，备份中的残留和处理方式见<a href="/privacy">隐私政策</a>。资料删除前请自行导出。</p>
 <h2>6. 隐私、争议与联系方式</h2><p>个人信息处理以<a href="/privacy">隐私政策</a>为准。问题、申诉和争议请先联系 ${esc(info.contact)}；法律有强制规定的，从其规定。本协议版本：${LEGAL_VERSION}。</p>`;
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="referrer" content="no-referrer"><title>${title} · 观象</title><script src="/theme.js?v=20261016-ui-1"></script><link rel="stylesheet" href="/legal.css"><link rel="stylesheet" href="/theme.css?v=20260930-1"><link rel="stylesheet" href="/theme-control.css?v=20261014-hig-1"></head><body class="legal-page"><a class="gx-skip" href="#main">跳到主要内容</a><header class="gx-site-header"><a class="brand" href="/" aria-label="观象首页"><span class="seal">象</span><span><b>观象</b><small>时空命理研判</small></span></a><nav class="gx-site-nav" aria-label="站点导航"><a href="/">排盘</a><a href="/learn.html">小课堂</a></nav></header><main id="main" tabindex="-1"><nav class="gx-doc-nav" aria-label="协议文件"><a href="/privacy"${privacy?' aria-current="page"':''}>隐私政策</a><a href="/terms"${privacy?'':' aria-current="page"'}>用户服务协议</a><a href="/account.html">账号中心</a></nav><h1>${title}</h1><p class="version">版本 ${LEGAL_VERSION}</p><p class="lead">请在提供出生资料或创建账号前阅读。${privacy?'下文逐项说明数据流向与删除方式。':'使用前请了解服务边界与双方权利。'}</p>${body}<footer>观象 · <a href="/privacy">隐私政策</a> · <a href="/terms">用户服务协议</a></footer></main><link rel="stylesheet" href="/rectification.css?v=20261015-rectify-1"><script src="/site-chrome.js?v=20261016-ui-1"></script><link rel="stylesheet" href="/gx-design.css?v=20261016-ui-1"><script src="/gx-experience.js?v=20261016-ui-1"></script></body></html>`;
}
