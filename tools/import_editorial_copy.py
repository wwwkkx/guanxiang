"""Import the editor's Word copy into browser and server data files.

Run this script whenever the source documents are updated. It deliberately
keeps the Word files as the source of truth and emits deterministic UTF-8
artifacts for the application.
"""

from __future__ import annotations

import json
import re
import os
from pathlib import Path

from docx import Document


PROJECT_ROOT = Path(__file__).resolve().parents[1]
COPY_ROOT = Path(os.environ.get("GX_COPY_ROOT", PROJECT_ROOT / "copy-source"))
def source_file(number: int, stem: str) -> Path:
    numbered = COPY_ROOT / f"{number}{stem}.docx"
    legacy = COPY_ROOT / f"{stem}.docx"
    return numbered if numbered.exists() else legacy


TONE_SOURCE = source_file(1, "总体语气和判断尺度")
TEN_GODS_SOURCE = source_file(2, "十神基础文案")
PLACEMENT_SOURCE = source_file(3, "十神落位差异")
STATUS_SOURCE = source_file(4, "十神状态修正")
PAIR_SOURCE = source_file(5, "十神两两组合")
DAY_MASTER_SOURCE = source_file(6, "十天干日主")
MONTH_COMMAND_SOURCE = source_file(7, "十二月令")
DAY_MASTER_MONTH_SOURCE = source_file(8, "日主与月令组合")
ELEMENT_FLOW_SOURCE = source_file(9, "五行强弱与流转")
PATTERN_SOURCE = source_file(10, "格局与组合结构")
PERIOD_SOURCE = source_file(11, "大运流年流月流日流时")
RELATION_SOURCE = source_file(12, "干支作用关系")
CLIMATE_SOURCE = source_file(13, "寒暖燥湿与出生地")
LIFE_TOPIC_SOURCE = source_file(14, "现实主题专项文案")
EVENT_SOURCE = source_file(15, "事件判断与证据等级")
HIDDEN_STEM_SOURCE = source_file(16, "地支藏干与十神透藏")
SHEN_SHA_SOURCE = source_file(17, "常用神煞现实翻译")
LANGUAGE_SOURCE = source_file(18, "术语翻译和禁用表达")

TEN_GODS = ["比肩", "劫财", "食神", "伤官", "正财", "偏财", "正官", "七杀", "正印", "偏印"]
DAY_MASTERS = list("甲乙丙丁戊己庚辛壬癸")
MONTH_BRANCHES = list("寅卯辰巳午未申酉戌亥子丑")
FIELD_KEYS = {
    "短标题": "shortTitle",
    "一句话直断": "directConclusion",
    "通俗定义": "plainDefinition",
    "内在驱动": "innerDrive",
    "外在行为": "outerBehavior",
    "顺用表现": "wellUsed",
    "偏用表现": "misused",
    "过旺表现": "overactive",
    "偏弱不现": "weakOrAbsent",
    "工作事业": "work",
    "学习创作": "learning",
    "财富资源": "wealth",
    "关系婚恋": "relationship",
    "家庭亲缘": "family",
    "情绪压力": "emotion",
    "行动建议": "action",
    "核对问题": "checkQuestions",
    "不适用条件": "notApplicable",
}
PLACEMENT_FIELDS = {
    "默认观察范围": "scope",
    "一句判断": "directConclusion",
    "顺用时": "wellUsed",
    "偏用时": "misused",
    "触发与例外": "boundary",
}
PLACEMENTS = [
    "年干", "年支本气", "年支中余气", "月干", "月令本气", "月支中余气",
    "日支本气", "日支中余气", "时干", "时支本气", "时支中余气",
]
STATUS_FIELDS = {
    "这意味着什么": "meaning",
    "文案应加强什么": "strengthen",
    "文案应减弱什么": "weaken",
    "不适用或反例": "boundary",
}
STATUSES = [
    "得月令", "失月令", "透干有根", "透干无根", "只藏不透", "藏于本气", "藏于中气", "藏于余气",
    "原局独现", "原局多现", "天干重复", "地支重复", "岁运新出现", "岁运重复原局", "被合", "被冲",
    "受生扶", "受克制", "生扶过度", "克制过度", "有通关", "无通关",
]
PAIR_FIELDS = {
    "核心机制": "coreMechanism",
    "走顺条件": "favorableConditions",
    "走偏路径": "adversePath",
    "生活场景": "lifeScene",
    "成立门槛": "threshold",
    "核对问题": "checkQuestion",
}
DAY_MASTER_FIELDS = {
    "核心意象": "coreImage",
    "行动方式": "actionStyle",
    "优势": "strengths",
    "失衡": "imbalance",
    "喜寒暖": "temperaturePreference",
    "最需条件": "requirements",
    "核对问题": "checkQuestion",
}
MONTH_COMMAND_FIELDS = {
    "季节气候": "seasonClimate",
    "当令主气": "rulingQi",
    "核心偏向": "coreBias",
    "最需调节": "adjustment",
    "常见误判": "misconception",
    "核对问题": "checkQuestion",
}
DAY_MASTER_MONTH_FIELDS = {
    "气候与承载": "climateCapacity",
    "核心矛盾": "coreConflict",
    "优先调节": "adjustment",
    "最容易误判": "misconception",
}
ELEMENT_STATE_FIELDS = {
    "一句判断": "directConclusion",
    "行为表现": "behavior",
    "有利条件": "favorableConditions",
    "风险": "risk",
    "不能直接推出": "boundary",
}
ELEMENT_FLOW_FIELDS = {
    "什么被输出": "sourceOutput",
    "什么得到增加": "targetIncrease",
    "顺畅时": "smooth",
    "堵塞时": "blocked",
    "可视化文案": "visualCopy",
}
ELEMENTS = list("木火土金水")
ELEMENT_STATE_KEYS = [f"{element}{state}" for element in ELEMENTS for state in ["偏强", "过强", "偏弱", "过弱或不现"]]
ELEMENT_FLOW_KEYS = ["木生火", "火生土", "土生金", "金生水", "水生木", "木克土", "土克水", "水克火", "火克金", "金克木"]
PATTERN_FIELDS = {
    "通俗定义": "plainDefinition",
    "成立条件": "formationConditions",
    "不成立条件": "failureConditions",
    "一句判断": "directConclusion",
    "走顺表现": "wellUsed",
    "走偏表现": "misused",
    "事业学习": "workAndLearning",
    "关系家庭": "relationshipAndFamily",
    "岁运触发": "periodTrigger",
    "核对与反例": "checkAndCounterexample",
}
PATTERN_NAMES = [
    "比肩格", "劫财格", "月劫格", "阳刃格", "食神格", "伤官格", "正财格", "偏财格", "正官格", "七杀格", "正印格", "偏印格",
    "曲直格", "炎上格", "从革格", "润下格", "稼穑格", "杀印相生", "食神制杀", "伤官配印", "官印相生", "食伤生财", "伤官生财", "财生官", "官杀混杂", "伤官见官", "枭神夺食", "比劫夺财", "羊刃驾杀", "财多身弱", "身杀两停", "从财格", "从杀格", "从儿格", "化气格", "调候优先结构", "通关结构",
]
PATTERN_IDS = [*range(1, 37), 39]
KNOWN_BLANK_PATTERN_GATES = {"伤官格", "正财格", "偏财格", "正官格", "七杀格", "正印格", "偏印格"}
PERIOD_LEVELS = ["大运", "流年", "流月", "流日", "流时"]
PERIOD_SCALE_FIELDS = {"主要看什么": "focus", "允许判断": "allowed", "不宜判断": "notAllowed", "与上层关系": "parentRelation", "建议篇幅": "suggestedLength"}
PERIOD_GOD_FIELDS = {"一句主线": "headline", "常见场景": "scenes", "走顺条件": "favorableConditions", "风险": "risk", "与原局同见": "sameAsNatal", "原局不见": "newToNatal"}
RELATION_FIELDS = {"关系定义": "definition", "成立门槛": "threshold", "一句判断": "headline", "走顺表现": "favorable", "走偏表现": "adverse", "现实场景": "scenes", "不能直断": "boundary"}
RELATION_NAMES = ["天干五合", "天干相克", "天干同类并见", "地支六合", "地支六冲", "地支三合", "地支三会", "地支半合", "地支相刑", "地支六害", "地支相破", "伏吟", "反吟", "天克地冲", "天合地合", "同柱干支生扶", "同柱干支相克", "合而不化", "合化成立", "冲而发动", "冲开库气", "空亡", "墓库被引动", "岁运并临"]
CLIMATE_FIELDS = {"结构含义": "structure", "一句判断": "headline", "现实表现": "realWorld", "有调候时": "balanced", "无调候时": "unbalanced", "地域修正": "geography", "不能直断": "boundary"}
CLIMATE_NAMES = ["寒而有暖源", "寒而无暖源", "热而有润泽", "热而无润泽", "燥而得水", "燥而水弱", "湿而得火", "湿而火弱", "寒湿并见", "燥热并见", "南方温暖环境", "北方寒冷环境", "沿海湿润环境", "内陆干燥环境", "高海拔昼夜温差", "出生地气候与节令一致", "出生地气候与节令相反"]
LIFE_TOPIC_FIELDS = {"优先证据": "primaryEvidence", "辅助证据": "secondaryEvidence", "一句主线": "headline", "有利场景": "favorable", "风险场景": "risk", "事件触发": "trigger", "行动建议": "action", "禁用断语": "prohibited"}
LIFE_TOPIC_NAMES = ["事业方向", "岗位职责", "管理与领导", "团队协作", "创业与项目", "学习与考试", "研究与深造", "创作与表达", "固定收入与经营", "机会资源与副业", "投资交易与风险", "合同规则与权责", "恋爱", "婚姻与长期关系", "父母与早年家庭", "兄弟姐妹与同辈", "子女与晚辈", "朋友与社交", "迁移出行与环境变化", "住房与生活安置", "日常节奏与精力分配", "情绪与压力反应", "名誉评价与公众形象", "长期目标与晚年安排"]
EVENT_NAMES = ["换工作或岗位变化", "升职或承担管理", "考试录取或资格取得", "创业或项目启动", "合作关系重组", "收入结构变化", "大额支出", "交易波动", "恋爱开始", "结婚或长期承诺", "关系冲突或分离", "搬迁出行", "家庭照护责任增加", "子女教育投入", "公开评价或名誉变化"]
EVENT_FIELDS = {"最低证据": "minimumEvidence", "明确断语": "directClaim", "条件断语": "conditionalClaim", "只提问": "questionOnly", "常见反例": "counterexamples"}
EVIDENCE_LEVEL_FIELDS = {"定义": "definition", "允许语气": "allowedTone", "可断到什么程度": "scope", "必须补问": "ask", "反证": "counterevidence", "示例句": "example"}
BRANCHES = list("子丑寅卯辰巳午未申酉戌亥")
HIDDEN_STEM_FIELDS = {"地支编码与属性": "branchProfile", "藏干构成与权重": "composition", "功能定位": "role", "透干显化机制": "exposed", "藏支潜伏机制": "concealed", "刑冲破害响应": "interaction"}
EXPOSURE_FIELDS = {"含义说明": "meaning", "对十神力量的影响": "effect", "在文案中怎样体现": "writing", "常见误判": "misconception"}
EXPOSURE_NAMES = ["十神透干且有根", "十神透干但无根", "十神只藏不透（本气）", "十神只藏不透（中气）", "十神只藏不透（余气）", "多处藏根（两个以上地支）", "岁运引透（原局藏、岁运透）", "藏干被冲破", "藏干被合化"]
SHEN_SHA_FIELDS = {"一句白话解释": "plainMeaning", "有参考价值的条件": "usefulWhen", "不必当真的条件": "discountWhen", "用户常见误区": "misconception", "使用场景限定": "scope"}
SHEN_SHA_NAMES = ["天乙贵人", "文昌贵人", "驿马", "桃花（咸池）", "华盖", "羊刃", "禄神", "天德贵人", "月德贵人", "太极贵人", "金舆", "将星", "学堂", "词馆", "天罗地网", "孤辰寡宿", "亡神劫煞"]
LANGUAGE_FIELDS = {"一句白话": "plainMeaning", "生活例子": "lifeExample", "容易误解成什么": "misconception", "推荐替代表达": "alternatives"}
LANGUAGE_NAMES = [*TEN_GODS, "日主", "月令", "透干", "有根", "无根", "生扶", "制约", "泄耗", "调候", "通关", "成格", "破格", "喜用", "忌神", "伏吟", "反吟", "合", "冲", "刑", "害", "空亡"]


def cell_text(cell) -> str:
    paragraphs = []
    for paragraph in cell.paragraphs:
        text = " ".join(paragraph.text.replace("\u00a0", " ").split())
        if text:
            paragraphs.append(text)
    return "\n\n".join(paragraphs)


def table_rows(table) -> dict[str, str]:
    values: dict[str, str] = {}
    for row in table.rows[1:]:
        field = cell_text(row.cells[0])
        value = cell_text(row.cells[2])
        if field and value:
            values[field] = value
    return values


def header_map(table) -> dict[str, int]:
    headers = {}
    for index, cell in enumerate(table.rows[0].cells):
        value = cell_text(cell)
        for canonical in ["位置", "默认观察范围", "一句判断", "顺用时", "偏用时", "触发与例外", "状态", "这意味着什么", "文案应加强什么", "文案应减弱什么", "不适用或反例"]:
            if value.startswith(canonical):
                value = canonical
                break
        headers[value] = index
    return headers


def load_placements(document) -> dict[str, dict[str, dict[str, str]]]:
    if len(document.tables) != len(TEN_GODS):
        raise RuntimeError(f"十神落位文档应包含 {len(TEN_GODS)} 个表格")
    placements = {}
    for god_name, table in zip(TEN_GODS, document.tables, strict=True):
        headers = header_map(table)
        missing_headers = [field for field in ["位置", *PLACEMENT_FIELDS] if field not in headers]
        if missing_headers:
            raise RuntimeError(f"{god_name}落位表缺少列：{'、'.join(missing_headers)}")
        items = {}
        for row in table.rows[1:]:
            position = cell_text(row.cells[headers["位置"]])
            if position not in PLACEMENTS:
                continue
            scope = cell_text(row.cells[headers["默认观察范围"]])
            values = {"scope": scope}
            for field, key in PLACEMENT_FIELDS.items():
                value = cell_text(row.cells[headers[field]])
                # Some unfinished rows repeat the observation scope in every cell.
                # Treat those as placeholders so the site falls back to base copy.
                values[key] = "" if key != "scope" and value == scope else value
            items[position] = values
        missing_positions = [position for position in PLACEMENTS if position not in items]
        if missing_positions:
            raise RuntimeError(f"{god_name}落位表缺少位置：{'、'.join(missing_positions)}")
        placements[god_name] = items
    return placements


def load_status_modifiers(document) -> dict[str, dict[str, str]]:
    if len(document.tables) != 1:
        raise RuntimeError("十神状态修正文档应包含且仅包含一个表格")
    table = document.tables[0]
    headers = header_map(table)
    missing_headers = [field for field in ["状态", *STATUS_FIELDS] if field not in headers]
    if missing_headers:
        raise RuntimeError(f"十神状态修正表缺少列：{'、'.join(missing_headers)}")
    modifiers = {}
    for row in table.rows[1:]:
        status = cell_text(row.cells[headers["状态"]])
        if status not in STATUSES:
            continue
        values = {key: cell_text(row.cells[headers[field]]) for field, key in STATUS_FIELDS.items()}
        for key, prefix in [("strengthen", "加强："), ("weaken", "减弱：")]:
            if values[key].startswith(prefix):
                values[key] = values[key][len(prefix):].strip()
        modifiers[status] = values
    missing_statuses = [status for status in STATUSES if status not in modifiers]
    if missing_statuses:
        raise RuntimeError(f"十神状态修正表缺少状态：{'、'.join(missing_statuses)}")
    return modifiers


def load_ten_god_pairs(document) -> dict[str, dict]:
    """Load all unordered pairs, including repeated pairs such as 比肩与比肩."""
    headings = [
        paragraph.text.strip()
        for paragraph in document.paragraphs
        if re.match(r"^CB\s+\d+", paragraph.text.strip())
    ]
    expected_pairs = [
        (first, second)
        for index, first in enumerate(TEN_GODS)
        for second in TEN_GODS[index:]
    ]
    if len(document.tables) != len(expected_pairs) or len(headings) != len(expected_pairs):
        raise RuntimeError(
            f"十神两两组合文档应包含 {len(expected_pairs)} 个标题和表格，"
            f"当前为 {len(headings)} 个标题、{len(document.tables)} 个表格"
        )

    pairs: dict[str, dict] = {}
    for index, (heading, table, expected) in enumerate(
        zip(headings, document.tables, expected_pairs, strict=True), start=1
    ):
        match = re.match(r"^CB\s+(\d+)\s+(.+?)与(.+?)\s+([AB])$", heading)
        if not match:
            raise RuntimeError(f"无法识别组合标题：{heading}")
        number, first, second, grade = match.groups()
        if (first, second) != expected or int(number) != index:
            raise RuntimeError(
                f"组合顺序不一致：第 {index} 组应为 {expected[0]}与{expected[1]}，实际为 {heading}"
            )
        if len(table.columns) != 3:
            raise RuntimeError(f"{heading} 应为三列表格")
        raw = {
            cell_text(row.cells[0]): cell_text(row.cells[2])
            for row in table.rows[1:]
            if cell_text(row.cells[0])
        }
        missing = [field for field in PAIR_FIELDS if not raw.get(field)]
        first_label = f"{first}为主"
        second_label = f"{second}为主" if first != second else f"{first}为主（辅助）"
        if not raw.get(first_label):
            missing.append(first_label)
        if not raw.get(second_label):
            missing.append(second_label)
        if missing:
            raise RuntimeError(f"{heading} 缺少字段：{'、'.join(missing)}")

        values = {key: raw[field] for field, key in PAIR_FIELDS.items()}
        by_primary = {first: raw[first_label]}
        repeat_amplifier = ""
        if first == second:
            repeat_amplifier = re.sub(r"^同上。?\s*", "", raw[second_label]).strip()
            repeat_amplifier = repeat_amplifier.strip("（） ")
        else:
            by_primary[second] = raw[second_label]
        key = f"{first}|{second}"
        pairs[key] = {
            "id": f"CB {int(number):02d}",
            "grade": grade,
            "gods": [first, second],
            "byPrimary": by_primary,
            "repeatAmplifier": repeat_amplifier,
            **values,
        }
    return pairs


def load_matrix_table(table, key_header: str, expected_keys: list[str], field_map: dict[str, str], label: str) -> dict[str, dict[str, str]]:
    """Load a simple author-maintained matrix and reject silent omissions."""
    headers = {cell_text(cell): index for index, cell in enumerate(table.rows[0].cells)}
    required = [key_header, *field_map]
    missing_headers = [header for header in required if header not in headers]
    if missing_headers:
        raise RuntimeError(f"{label}缺少列：{'、'.join(missing_headers)}")
    items: dict[str, dict[str, str]] = {}
    for row in table.rows[1:]:
        raw_key = cell_text(row.cells[headers[key_header]])
        key = raw_key.removesuffix("月") if key_header == "月令" else raw_key
        if key not in expected_keys:
            continue
        values = {target: cell_text(row.cells[headers[source]]) for source, target in field_map.items()}
        missing = [source for source, target in field_map.items() if not values[target]]
        if missing:
            raise RuntimeError(f"{label}{raw_key}缺少字段：{'、'.join(missing)}")
        items[key] = values
    missing_keys = [key for key in expected_keys if key not in items]
    if missing_keys:
        raise RuntimeError(f"{label}缺少项目：{'、'.join(missing_keys)}")
    return items


def load_day_masters(document) -> dict[str, dict[str, str]]:
    if len(document.tables) != 1:
        raise RuntimeError("十天干日主文档应包含且仅包含一个表格")
    return load_matrix_table(document.tables[0], "日主", DAY_MASTERS, DAY_MASTER_FIELDS, "日主表")


def load_month_commands(document) -> dict[str, dict[str, str]]:
    if len(document.tables) != 1:
        raise RuntimeError("十二月令文档应包含且仅包含一个表格")
    return load_matrix_table(document.tables[0], "月令", MONTH_BRANCHES, MONTH_COMMAND_FIELDS, "月令表")


def load_day_master_month_pairs(document) -> dict[str, dict[str, str]]:
    if len(document.tables) != len(DAY_MASTERS):
        raise RuntimeError(f"日主与月令组合文档应包含 {len(DAY_MASTERS)} 个表格")
    pairs: dict[str, dict[str, str]] = {}
    expected_labels = [f"{day_master}日主生于{branch}月" for day_master in DAY_MASTERS for branch in MONTH_BRANCHES]
    for day_master, table in zip(DAY_MASTERS, document.tables, strict=True):
        headers = {cell_text(cell): index for index, cell in enumerate(table.rows[0].cells)}
        required = ["组合", *DAY_MASTER_MONTH_FIELDS]
        missing_headers = [header for header in required if header not in headers]
        if missing_headers:
            raise RuntimeError(f"{day_master}日主与月令组合表缺少列：{'、'.join(missing_headers)}")
        for row in table.rows[1:]:
            label = cell_text(row.cells[headers["组合"]])
            match = re.fullmatch(r"([甲乙丙丁戊己庚辛壬癸])日主生于([寅卯辰巳午未申酉戌亥子丑])月", label)
            if not match:
                continue
            actual_day_master, branch = match.groups()
            if actual_day_master != day_master:
                raise RuntimeError(f"{day_master}日主表出现错误组合：{label}")
            values = {target: cell_text(row.cells[headers[source]]) for source, target in DAY_MASTER_MONTH_FIELDS.items()}
            missing = [source for source, target in DAY_MASTER_MONTH_FIELDS.items() if not values[target]]
            if missing:
                raise RuntimeError(f"{label}缺少字段：{'、'.join(missing)}")
            pairs[f"{day_master}|{branch}"] = {"label": label, **values}
    missing_labels = [label for label in expected_labels if f"{label[0]}|{label[-2]}" not in pairs]
    if missing_labels:
        raise RuntimeError(f"日主与月令组合缺少：{'、'.join(missing_labels)}")
    return pairs


def load_element_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, dict[str, str]]]:
    if len(document.tables) != 2:
        raise RuntimeError("五行强弱与流转文档应包含两个表格")
    states = load_matrix_table(document.tables[0], "五行状态", ELEMENT_STATE_KEYS, ELEMENT_STATE_FIELDS, "五行状态表")
    flows = load_matrix_table(document.tables[1], "关系", ELEMENT_FLOW_KEYS, ELEMENT_FLOW_FIELDS, "五行流转表")
    return states, flows


def load_patterns(document) -> dict[str, dict[str, str]]:
    headings = [p.text.strip() for p in document.paragraphs if re.match(r"^PT\s+\d+", p.text.strip())]
    if len(headings) != len(PATTERN_NAMES) or len(document.tables) != len(PATTERN_NAMES):
        raise RuntimeError(f"格局文档应包含 {len(PATTERN_NAMES)} 个标题和表格")
    patterns = {}
    for heading, table, name, expected_id in zip(headings, document.tables, PATTERN_NAMES, PATTERN_IDS, strict=True):
        match = re.fullmatch(r"PT\s+(\d+)\s+(.+)", heading)
        if not match or int(match.group(1)) != expected_id or match.group(2).strip() != name:
            raise RuntimeError(f"格局文档标题顺序不一致：预期 PT {expected_id:02d} {name}，实际 {heading}")
        if len(table.columns) != 3:
            raise RuntimeError(f"{name}应为三列表格")
        raw = {cell_text(row.cells[0]): cell_text(row.cells[2]) for row in table.rows[1:]}
        missing = [field for field in PATTERN_FIELDS if field not in raw or (not raw[field] and not (field == "成立条件" and name in KNOWN_BLANK_PATTERN_GATES))]
        if missing:
            raise RuntimeError(f"{name}缺少字段：{'、'.join(missing)}")
        patterns[name] = {"id": f"PT {expected_id:02d}", "name": name, **{target: raw[field] for field, target in PATTERN_FIELDS.items()}}
    return patterns


def load_period_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, dict[str, dict[str, str]]]]:
    headings = [p.text.strip() for p in document.paragraphs if re.match(r"^TM\s+\d+", p.text.strip())]
    if len(document.tables) != len(TEN_GODS) + 1 or len(headings) != len(TEN_GODS):
        raise RuntimeError("时间文档应包含一张时间尺度表和十张十神时间表")
    scale = load_matrix_table(document.tables[0], "层级", PERIOD_LEVELS, PERIOD_SCALE_FIELDS, "时间尺度表")
    periods = {}
    for number, (name, heading, table) in enumerate(zip(TEN_GODS, headings, document.tables[1:], strict=True), 1):
        match = re.fullmatch(r"TM\s+(\d+)\s+(.+)进入流运", heading)
        if not match or int(match.group(1)) != number or match.group(2) != name:
            raise RuntimeError(f"时间文档标题顺序不一致：预期 TM {number:02d} {name}进入流运，实际 {heading}")
        periods[name] = load_matrix_table(table, "层级", PERIOD_LEVELS, PERIOD_GOD_FIELDS, f"{name}时间表")
    return scale, periods


def load_narrative_modules(document, prefix: str, names: list[str], fields: dict[str, str]) -> dict[str, dict[str, str]]:
    headings = [p.text.strip() for p in document.paragraphs if re.match(rf"^{prefix}\s+\d+", p.text.strip())]
    if len(headings) != len(names) or len(document.tables) != len(names):
        raise RuntimeError(f"{prefix}文档应包含 {len(names)} 个标题和表格")
    modules = {}
    for index, (name, heading, table) in enumerate(zip(names, headings, document.tables, strict=True), start=1):
        match = re.fullmatch(rf"{prefix}\s+(\d+)\s+(.+)", heading)
        if not match or int(match.group(1)) != index or match.group(2).strip() != name:
            raise RuntimeError(f"{prefix}标题顺序不一致：预期 {prefix} {index:02d} {name}，实际 {heading}")
        if len(table.columns) != 3:
            raise RuntimeError(f"{heading}应为三列表格")
        raw = {cell_text(row.cells[0]): cell_text(row.cells[2]) for row in table.rows[1:]}
        missing = [field for field in fields if not raw.get(field)]
        if missing:
            raise RuntimeError(f"{heading}缺少字段：{'、'.join(missing)}")
        modules[name] = {"id": f"{prefix} {index:02d}", "name": name, **{target: raw[field] for field, target in fields.items()}}
    return modules


def load_event_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, dict[str, str]]]:
    if len(document.tables) != len(EVENT_NAMES) + 1:
        raise RuntimeError("事件文档应包含一张证据等级表和十五张事件表")
    levels = {}
    table = document.tables[0]
    headers = {cell_text(cell): index for index, cell in enumerate(table.rows[0].cells)}
    if not {"等级", *EVIDENCE_LEVEL_FIELDS}.issubset(headers):
        raise RuntimeError("证据等级表缺少列")
    for index, row in enumerate(table.rows[1:]):
        label = cell_text(row.cells[headers["等级"]])
        if not label.startswith(f"L{index} "):
            raise RuntimeError(f"证据等级顺序有误：{label}")
        values = {target: cell_text(row.cells[headers[source]]) for source, target in EVIDENCE_LEVEL_FIELDS.items()}
        if not all(values.values()):
            raise RuntimeError(f"证据等级 {label} 存在空字段")
        levels[f"L{index}"] = {"name": label, **values}
    if len(levels) != 5:
        raise RuntimeError("证据等级应为 L0–L4")
    headings = [p.text.strip() for p in document.paragraphs if re.match(r"^EV\s+\d+", p.text.strip())]
    if len(headings) != len(EVENT_NAMES):
        raise RuntimeError("事件文档标题数不正确")
    events = {}
    for index, (name, heading, event_table) in enumerate(zip(EVENT_NAMES, headings, document.tables[1:], strict=True), 1):
        match = re.fullmatch(r"EV\s+(\d+)\s+(.+)", heading)
        if not match or int(match.group(1)) != index or match.group(2).strip() != name:
            raise RuntimeError(f"事件标题顺序不一致：{heading}")
        raw = table_rows(event_table)
        if not all(raw.get(field) for field in EVENT_FIELDS):
            raise RuntimeError(f"事件 {name} 有空字段")
        events[name] = {"id": f"EV {index:02d}", "name": name, **{target: raw[source] for source, target in EVENT_FIELDS.items()}}
    return levels, events


def load_hidden_stem_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, dict[str, str]]]:
    if len(document.tables) != 14:
        raise RuntimeError("藏干文档应包含一张藏干表、十二张地支表和一张透藏状态表")
    summary_table = document.tables[0]
    headers = {cell_text(cell): index for index, cell in enumerate(summary_table.rows[0].cells)}
    if not {"地支", "本气", "中气", "余气", "藏干力量说明", "透藏转换要点"}.issubset(headers):
        raise RuntimeError("十二地支藏干表缺少列")
    headings = [p.text.strip() for p in document.paragraphs if re.match(r"^CG\s+\d+", p.text.strip())]
    if len(headings) != 12 or len(summary_table.rows) != 13:
        raise RuntimeError("十二地支的标题或总表行数不正确")
    branches = {}
    for index, (name, heading, table, row) in enumerate(zip(BRANCHES, headings, document.tables[1:13], summary_table.rows[1:], strict=True), 1):
        match = re.fullmatch(r"CG\s+(\d+)\s+([子丑寅卯辰巳午未申酉戌亥])（藏(.+)）", heading)
        if not match or int(match.group(1)) != index or match.group(2) != name or cell_text(row.cells[headers["地支"]]) != name:
            raise RuntimeError(f"藏干标题或总表顺序不一致：{heading}")
        stems = [cell_text(row.cells[headers[key]]) for key in ["本气", "中气", "余气"]]
        if sorted(value[0] for value in stems if value != "无") != sorted(match.group(3)):
            raise RuntimeError(f"{name}支藏干与标题所列字不一致")
        raw = table_rows(table)
        if not all(raw.get(field) for field in HIDDEN_STEM_FIELDS):
            raise RuntimeError(f"{name}支说明有空字段")
        branches[name] = {"id": f"CG {index:02d}", "name": name, "stems": [value[0] for value in stems if value != "无"], "strength": cell_text(row.cells[headers["藏干力量说明"]]), "conversion": cell_text(row.cells[headers["透藏转换要点"]]), **{target: raw[source] for source, target in HIDDEN_STEM_FIELDS.items()}}
    states = load_matrix_table(document.tables[13], "状态", EXPOSURE_NAMES, EXPOSURE_FIELDS, "透藏状态表")
    return branches, states


def load_shen_sha_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, str]]:
    if len(document.tables) != 2 or len(document.tables[0].rows) != len(SHEN_SHA_NAMES) + 1:
        raise RuntimeError("神煞文档应包含十七项神煞及一张使用总则表")
    entries = load_matrix_table(document.tables[0], "神煞名称", SHEN_SHA_NAMES, SHEN_SHA_FIELDS, "神煞表")
    rules = table_rows(document.tables[1])
    required = ["神煞与十神的关系", "用户最常问的神煞", "不推荐使用的神煞", "神煞的展示策略", "神煞的断语限度"]
    if any(not rules.get(key) for key in required):
        raise RuntimeError("神煞使用总则缺少字段")
    return entries, {key: rules[key] for key in required}


def load_language_copy(document) -> tuple[dict[str, dict[str, str]], dict[str, str]]:
    if len(document.tables) != 2 or len(document.tables[0].rows) != len(LANGUAGE_NAMES) + 1:
        raise RuntimeError("术语文档应包含三十一项术语及一张写作规范表")
    terms = load_matrix_table(document.tables[0], "术语", LANGUAGE_NAMES, LANGUAGE_FIELDS, "术语表")
    rules = table_rows(document.tables[1])
    required = ["空话清单", "替换原则", "喜欢的动词", "避免的标签", "段落节奏"]
    if any(not rules.get(key) for key in required):
        raise RuntimeError("术语写作规范缺少字段")
    return terms, {key: rules[key] for key in required}


def load_copy() -> dict:
    tone_document = Document(TONE_SOURCE)
    ten_gods_document = Document(TEN_GODS_SOURCE)
    placement_document = Document(PLACEMENT_SOURCE)
    status_document = Document(STATUS_SOURCE)
    pair_document = Document(PAIR_SOURCE)
    day_master_document = Document(DAY_MASTER_SOURCE)
    month_command_document = Document(MONTH_COMMAND_SOURCE)
    day_master_month_document = Document(DAY_MASTER_MONTH_SOURCE)
    element_flow_document = Document(ELEMENT_FLOW_SOURCE)
    pattern_document = Document(PATTERN_SOURCE)
    period_document = Document(PERIOD_SOURCE)
    relation_document = Document(RELATION_SOURCE)
    climate_document = Document(CLIMATE_SOURCE)
    life_topic_document = Document(LIFE_TOPIC_SOURCE)
    event_document = Document(EVENT_SOURCE)
    hidden_stem_document = Document(HIDDEN_STEM_SOURCE)
    shen_sha_document = Document(SHEN_SHA_SOURCE)
    language_document = Document(LANGUAGE_SOURCE)
    if len(tone_document.tables) != 1:
        raise RuntimeError("总体语气文档应包含且仅包含一个表格")
    if len(ten_gods_document.tables) != len(TEN_GODS):
        raise RuntimeError(f"十神文档应包含 {len(TEN_GODS)} 个表格")

    tone = table_rows(tone_document.tables[0])
    ten_gods = {}
    for name, table in zip(TEN_GODS, ten_gods_document.tables, strict=True):
        raw = table_rows(table)
        missing = [field for field in FIELD_KEYS if not raw.get(field)]
        if missing:
            raise RuntimeError(f"{name} 缺少字段：{'、'.join(missing)}")
        ten_gods[name] = {key: raw[field] for field, key in FIELD_KEYS.items()}

    element_states, element_flows = load_element_copy(element_flow_document)
    time_scales, period_gods = load_period_copy(period_document)
    evidence_levels, event_templates = load_event_copy(event_document)
    hidden_branches, exposure_states = load_hidden_stem_copy(hidden_stem_document)
    shen_sha, shen_sha_rules = load_shen_sha_copy(shen_sha_document)
    glossary, language_rules = load_language_copy(language_document)
    return {
        "version": "2026-09-23.4",
        "sources": [TONE_SOURCE.name, TEN_GODS_SOURCE.name, PLACEMENT_SOURCE.name, STATUS_SOURCE.name, PAIR_SOURCE.name, DAY_MASTER_SOURCE.name, MONTH_COMMAND_SOURCE.name, DAY_MASTER_MONTH_SOURCE.name, ELEMENT_FLOW_SOURCE.name, PATTERN_SOURCE.name, PERIOD_SOURCE.name, RELATION_SOURCE.name, CLIMATE_SOURCE.name, LIFE_TOPIC_SOURCE.name, EVENT_SOURCE.name, HIDDEN_STEM_SOURCE.name, SHEN_SHA_SOURCE.name, LANGUAGE_SOURCE.name],
        "tone": tone,
        "tenGods": ten_gods,
        "placements": load_placements(placement_document),
        "statusModifiers": load_status_modifiers(status_document),
        "tenGodPairs": load_ten_god_pairs(pair_document),
        "dayMasters": load_day_masters(day_master_document),
        "monthCommands": load_month_commands(month_command_document),
        "dayMasterMonthPairs": load_day_master_month_pairs(day_master_month_document),
        "elementStates": element_states,
        "elementFlows": element_flows,
        "patterns": load_patterns(pattern_document),
        "timeScales": time_scales,
        "periodGods": period_gods,
        "stemBranchRelations": load_narrative_modules(relation_document, "DY", RELATION_NAMES, RELATION_FIELDS),
        "climatePatterns": load_narrative_modules(climate_document, "CL", CLIMATE_NAMES, CLIMATE_FIELDS),
        "lifeTopics": load_narrative_modules(life_topic_document, "LF", LIFE_TOPIC_NAMES, LIFE_TOPIC_FIELDS),
        "evidenceLevels": evidence_levels,
        "eventTemplates": event_templates,
        "hiddenStemBranches": hidden_branches,
        "exposureStates": exposure_states,
        "shenSha": shen_sha,
        "shenShaRules": shen_sha_rules,
        "glossary": glossary,
        "languageRules": language_rules,
    }


def main() -> None:
    data = load_copy()
    encoded = json.dumps(data, ensure_ascii=False, indent=2)

    web_target = PROJECT_ROOT / "web" / "dist" / "editorial-copy.js"
    server_target = PROJECT_ROOT / "server" / "content" / "editorial-copy.json"
    server_target.parent.mkdir(parents=True, exist_ok=True)
    web_target.write_text(
        "/* Generated from the editor's Word documents. Do not edit by hand. */\n"
        f"const GX_EDITORIAL_COPY=Object.freeze({encoded});\n",
        encoding="utf-8",
    )
    server_target.write_text(encoded + "\n", encoding="utf-8")
    print(
        f"Imported {len(data['tenGods'])} ten-god modules, "
        f"{sum(len(v) for v in data['placements'].values())} placement modules, "
        f"{len(data['statusModifiers'])} state modifiers and "
        f"{len(data['tenGodPairs'])} pair modules, "
        f"{len(data['dayMasters'])} day-master modules, "
        f"{len(data['monthCommands'])} month-command modules and "
        f"{len(data['dayMasterMonthPairs'])} day-master/month modules, "
        f"{len(data['elementStates'])} element-state modules and "
        f"{len(data['elementFlows'])} element-flow modules, "
        f"{len(data['patterns'])} patterns and "
        f"{sum(len(v) for v in data['periodGods'].values())} period modules, "
        f"{len(data['stemBranchRelations'])} relation modules, "
        f"{len(data['climatePatterns'])} climate modules and "
        f"{len(data['lifeTopics'])} life-topic modules, "
        f"{len(data['evidenceLevels'])} evidence grades, "
        f"{len(data['eventTemplates'])} event modules, "
        f"{len(data['hiddenStemBranches'])} hidden-stem branches and "
        f"{len(data['exposureStates'])} exposure states, "
        f"{len(data['shenSha'])} auxiliary stars and "
        f"{len(data['glossary'])} glossary entries"
    )
    print(web_target)
    print(server_target)


if __name__ == "__main__":
    main()
