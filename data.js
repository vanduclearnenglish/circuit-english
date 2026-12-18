window.APP_DATA = {
  topics: [
    { id: "schematic", title: "Schematic", blurb: "Nets, symbols, pins, and ERC" },
    { id: "pcb", title: "PCB layout", blurb: "Footprints, vias, traces, and layers" },
    { id: "components", title: "Components", blurb: "Passives, ICs, connectors, and polarity" },
    { id: "power", title: "Power and signals", blurb: "Rails, decoupling, clocks, and impedance" },
    { id: "assembly", title: "Assembly", blurb: "SMT, BOM, reflow, and inspection" },
    { id: "debug", title: "Test and debug", blurb: "Probes, shorts, ripple, and bring-up" },
  ],
  words: [
    { id: "s1", topic: "schematic", en: "schematic", ipa: "/skiˈmætɪk/", meaning: "a diagram that shows how circuit parts are connected", vi: "sơ đồ nguyên lý, cho thấy các linh kiện được nối với nhau", example: "Please review the power schematic before layout." },
    { id: "s2", topic: "schematic", en: "net", ipa: "/net/", meaning: "a named electrical connection between pins", vi: "một kết nối điện có tên giữa các chân linh kiện", example: "Rename this net to USB_DP." },
    { id: "s3", topic: "schematic", en: "net label", ipa: "/net ˈleɪbl/", meaning: "a name placed on a wire to identify a net", vi: "nhãn đặt trên dây để nhận biết một net", example: "Add a net label instead of drawing a long wire." },
    { id: "s4", topic: "schematic", en: "reference designator", ipa: "/ˈrefrəns ˈdezɪɡneɪtər/", meaning: "the unique ID of a part, such as R12 or U3", vi: "mã định danh riêng của linh kiện, ví dụ R12 hoặc U3", example: "The reference designator for this resistor is R7." },
    { id: "s5", topic: "schematic", en: "pin", ipa: "/pɪn/", meaning: "a terminal on a symbol or component", vi: "chân của ký hiệu hoặc linh kiện", example: "Pin 1 of U2 is the reset input." },
    { id: "s6", topic: "schematic", en: "symbol", ipa: "/ˈsɪmbl/", meaning: "the graphic used for a part on a schematic", vi: "ký hiệu đồ họa của linh kiện trên sơ đồ nguyên lý", example: "This op-amp symbol is missing the power pins." },
    { id: "s7", topic: "schematic", en: "ERC", ipa: "/ˌiː ɑːr ˈsiː/", meaning: "electrical rule check; a schematic error check", vi: "kiểm tra quy tắc điện, dùng để tìm lỗi trên sơ đồ nguyên lý", example: "ERC reports an unconnected input on U5." },
    { id: "s8", topic: "schematic", en: "no connect", ipa: "/noʊ kəˈnekt/", meaning: "a marker showing a pin is intentionally unused", vi: "ký hiệu cho biết chân cố ý không được nối", example: "Place a no-connect flag on the unused pin." },
    { id: "s9", topic: "schematic", en: "hierarchical sheet", ipa: "/ˌhaɪəˈrɑːrkɪkl ʃiːt/", meaning: "a child sheet inside a larger schematic design", vi: "trang con nằm trong một thiết kế sơ đồ lớn hơn", example: "The MCU is on a hierarchical sheet." },
    { id: "s10", topic: "schematic", en: "off-page connector", ipa: "/ˌɔːf peɪdʒ kəˈnektər/", meaning: "a marker that continues a net on another sheet", vi: "ký hiệu nối tiếp một net sang trang khác", example: "Use an off-page connector for the clock net." },

    { id: "p1", topic: "pcb", en: "PCB", ipa: "/ˌpiː siː ˈbiː/", meaning: "printed circuit board", vi: "bo mạch in", example: "The PCB has four copper layers." },
    { id: "p2", topic: "pcb", en: "footprint", ipa: "/ˈfʊtprɪnt/", meaning: "the pad pattern for a component on the board", vi: "hình dạng pad của linh kiện trên bo mạch", example: "This IC footprint does not match the datasheet." },
    { id: "p3", topic: "pcb", en: "pad", ipa: "/pæd/", meaning: "a copper area used to solder a pin", vi: "vùng đồng dùng để hàn chân linh kiện", example: "The pad is too small for hand soldering." },
    { id: "p4", topic: "pcb", en: "via", ipa: "/ˈvaɪə/", meaning: "a plated hole that connects copper layers", vi: "lỗ mạ nối các lớp đồng với nhau", example: "Add a via next to the ground pad." },
    { id: "p5", topic: "pcb", en: "trace", ipa: "/treɪs/", meaning: "a copper path that carries a signal or power", vi: "đường đồng dẫn tín hiệu hoặc nguồn", example: "Keep the USB traces short and matched." },
    { id: "p6", topic: "pcb", en: "silkscreen", ipa: "/ˈsɪlkskriːn/", meaning: "printed text and outlines on the board surface", vi: "lớp chữ và đường viền in trên bề mặt bo mạch", example: "Move the silkscreen so it does not cover the pads." },
    { id: "p7", topic: "pcb", en: "solder mask", ipa: "/ˈsoʊldər mæsk/", meaning: "the protective coating that leaves pads exposed", vi: "lớp phủ bảo vệ, chỉ để lộ các pad", example: "The solder mask opening is too narrow." },
    { id: "p8", topic: "pcb", en: "stackup", ipa: "/ˈstækʌp/", meaning: "the order and thickness of PCB layers", vi: "thứ tự và độ dày các lớp của PCB", example: "Please send the stackup to the fabricator." },
    { id: "p9", topic: "pcb", en: "clearance", ipa: "/ˈklɪrəns/", meaning: "the minimum space between copper objects", vi: "khoảng cách tối thiểu giữa các đối tượng đồng", example: "This net violates the clearance rule." },
    { id: "p10", topic: "pcb", en: "DRC", ipa: "/ˌdiː ɑːr ˈsiː/", meaning: "design rule check; a PCB layout error check", vi: "kiểm tra quy tắc thiết kế, dùng để tìm lỗi layout PCB", example: "DRC still shows two unrouted nets." },

    { id: "c1", topic: "components", en: "resistor", ipa: "/rɪˈzɪstər/", meaning: "a part that limits current", vi: "điện trở, linh kiện hạn chế dòng điện", example: "Place a 10 kΩ resistor on the reset line." },
    { id: "c2", topic: "components", en: "capacitor", ipa: "/kəˈpæsɪtər/", meaning: "a part that stores charge and filters noise", vi: "tụ điện, linh kiện tích điện và lọc nhiễu", example: "Put a 100 nF capacitor next to each power pin." },
    { id: "c3", topic: "components", en: "inductor", ipa: "/ɪnˈdʌktər/", meaning: "a coil that stores energy in a magnetic field", vi: "cuộn cảm, lưu năng lượng trong từ trường", example: "The buck converter needs a 4.7 µH inductor." },
    { id: "c4", topic: "components", en: "diode", ipa: "/ˈdaɪoʊd/", meaning: "a part that lets current flow mainly in one direction", vi: "điốt, linh kiện cho dòng điện đi chủ yếu theo một chiều", example: "Check the diode polarity before assembly." },
    { id: "c5", topic: "components", en: "MOSFET", ipa: "/ˈmɒsfet/", meaning: "a transistor often used as a switch", vi: "transistor MOSFET, thường dùng như một công tắc", example: "This MOSFET needs a gate resistor." },
    { id: "c6", topic: "components", en: "crystal", ipa: "/ˈkrɪstl/", meaning: "a part that sets a precise clock frequency", vi: "thạch anh, linh kiện tạo tần số clock chính xác", example: "Keep the crystal close to the MCU." },
    { id: "c7", topic: "components", en: "connector", ipa: "/kəˈnektər/", meaning: "a part that joins the board to a cable or another board", vi: "đầu nối, dùng để nối bo với cáp hoặc bo khác", example: "The USB connector is on the board edge." },
    { id: "c8", topic: "components", en: "ferrite bead", ipa: "/ˈferaɪt biːd/", meaning: "a part that blocks high-frequency noise", vi: "hạt ferrite, linh kiện chặn nhiễu tần số cao", example: "Add a ferrite bead on the analog supply." },
    { id: "c9", topic: "components", en: "polarity", ipa: "/pəˈlærəti/", meaning: "the correct positive and negative orientation", vi: "cực tính, chiều dương và âm đúng của linh kiện", example: "The LED polarity is marked on the silkscreen." },
    { id: "c10", topic: "components", en: "datasheet", ipa: "/ˈdeɪtəʃiːt/", meaning: "the official document that describes a component", vi: "tài liệu chính thức mô tả linh kiện", example: "Confirm the pinout in the datasheet." },

    { id: "w1", topic: "power", en: "ground", ipa: "/ɡraʊnd/", meaning: "the common return path, often labeled GND", vi: "mass, đường trở về chung, thường ghi là GND", example: "Tie the shield to ground at one point." },
    { id: "w2", topic: "power", en: "power rail", ipa: "/ˈpaʊər reɪl/", meaning: "a supply voltage used across the board", vi: "đường nguồn, mức điện áp dùng chung trên bo", example: "The 3.3 V power rail is noisy under load." },
    { id: "w3", topic: "power", en: "decoupling capacitor", ipa: "/diːˈkʌplɪŋ kəˈpæsɪtər/", meaning: "a capacitor placed close to an IC to stabilize its supply", vi: "tụ lọc nguồn đặt sát IC để ổn định nguồn cấp", example: "Move the decoupling capacitor closer to U1." },
    { id: "w4", topic: "power", en: "pull-up resistor", ipa: "/ˈpʊl ʌp rɪˈzɪstər/", meaning: "a resistor that holds a signal high when nothing else drives it", vi: "điện trở kéo lên, giữ tín hiệu ở mức cao khi không bị kéo xuống", example: "The I2C lines need pull-up resistors." },
    { id: "w5", topic: "power", en: "pull-down resistor", ipa: "/ˈpʊl daʊn rɪˈzɪstər/", meaning: "a resistor that holds a signal low by default", vi: "điện trở kéo xuống, giữ tín hiệu ở mức thấp mặc định", example: "Add a pull-down resistor on the enable pin." },
    { id: "w6", topic: "power", en: "impedance", ipa: "/ɪmˈpiːdns/", meaning: "opposition to alternating current, important for high-speed traces", vi: "trở kháng, mức cản trở dòng xoay chiều, quan trọng với đường tốc độ cao", example: "This differential pair needs 90 ohm impedance." },
    { id: "w7", topic: "power", en: "differential pair", ipa: "/ˌdɪfəˈrenʃl per/", meaning: "two traces that carry opposite signals together", vi: "cặp vi sai, hai đường dẫn tín hiệu ngược nhau cùng đi", example: "Route USB as a differential pair." },
    { id: "w8", topic: "power", en: "clock", ipa: "/klɑːk/", meaning: "a timing signal that synchronizes digital circuits", vi: "xung clock, tín hiệu định thời để đồng bộ mạch số", example: "The clock trace should not run next to the antenna." },
    { id: "w9", topic: "power", en: "reset", ipa: "/ˈriːset/", meaning: "a signal that returns a chip to a known start state", vi: "tín hiệu reset, đưa chip về trạng thái khởi đầu đã biết", example: "Hold reset low until the supply is stable." },
    { id: "w10", topic: "power", en: "ripple", ipa: "/ˈrɪpl/", meaning: "small unwanted voltage variation on a DC supply", vi: "gợn sóng, dao động điện áp nhỏ không mong muốn trên nguồn DC", example: "The 5 V rail has too much ripple." },

    { id: "a1", topic: "assembly", en: "BOM", ipa: "/bɒm/", meaning: "bill of materials; the list of parts for a board", vi: "bảng kê linh kiện của một bo mạch", example: "Update the BOM before we order parts." },
    { id: "a2", topic: "assembly", en: "SMT", ipa: "/ˌes em ˈtiː/", meaning: "surface-mount technology", vi: "công nghệ gắn linh kiện bề mặt", example: "Most parts on this board are SMT." },
    { id: "a3", topic: "assembly", en: "through-hole", ipa: "/θruː hoʊl/", meaning: "a part whose leads go through holes in the PCB", vi: "linh kiện xuyên lỗ, chân đi xuyên qua lỗ trên PCB", example: "The power connector is through-hole." },
    { id: "a4", topic: "assembly", en: "solder paste", ipa: "/ˈsoʊldər peɪst/", meaning: "a paste used to attach SMT parts before reflow", vi: "kem hàn, dùng để gắn linh kiện SMT trước khi hàn reflow", example: "Print solder paste with the new stencil." },
    { id: "a5", topic: "assembly", en: "stencil", ipa: "/ˈstensl/", meaning: "a metal sheet used to deposit solder paste", vi: "khuôn in kem hàn bằng tấm kim loại", example: "The stencil aperture for QFN pads is too large." },
    { id: "a6", topic: "assembly", en: "reflow", ipa: "/ˈriːfloʊ/", meaning: "heating the board so solder paste melts and joints form", vi: "hàn reflow, nung bo để kem hàn chảy và tạo mối hàn", example: "The boards go through reflow after placement." },
    { id: "a7", topic: "assembly", en: "pick and place", ipa: "/pɪk ənd pleɪs/", meaning: "the machine process that puts parts on the board", vi: "công đoạn máy gắp và đặt linh kiện lên bo", example: "Pick and place starts after paste printing." },
    { id: "a8", topic: "assembly", en: "AOI", ipa: "/ˌeɪ oʊ ˈaɪ/", meaning: "automated optical inspection", vi: "kiểm tra quang học tự động", example: "AOI found a tombstoned resistor." },
    { id: "a9", topic: "assembly", en: "fiducial", ipa: "/fɪˈduːʃl/", meaning: "a mark used by machines to locate the board", vi: "điểm chuẩn để máy định vị bo mạch", example: "Add two fiducials near the board corners." },
    { id: "a10", topic: "assembly", en: "panel", ipa: "/ˈpænl/", meaning: "several boards joined for manufacturing", vi: "panel, nhiều bo ghép lại để sản xuất", example: "We will assemble the boards in a panel of four." },

    { id: "d1", topic: "debug", en: "test point", ipa: "/test pɔɪnt/", meaning: "a pad or pin used for measurement", vi: "điểm đo, pad hoặc chân dùng để đo tín hiệu", example: "Add a test point on the 3.3 V rail." },
    { id: "d2", topic: "debug", en: "probe", ipa: "/proʊb/", meaning: "the tip used to measure a signal", vi: "đầu đo dùng để đo tín hiệu", example: "Use a short ground probe on the oscilloscope." },
    { id: "d3", topic: "debug", en: "oscilloscope", ipa: "/əˈsɪləskoʊp/", meaning: "an instrument that shows a signal over time", vi: "máy hiện sóng, hiển thị tín hiệu theo thời gian", example: "Check the clock on the oscilloscope." },
    { id: "d4", topic: "debug", en: "multimeter", ipa: "/ˈmʌltimiːtər/", meaning: "a meter for voltage, current, and resistance", vi: "đồng hồ vạn năng, đo áp, dòng và điện trở", example: "Measure the rail with a multimeter first." },
    { id: "d5", topic: "debug", en: "short circuit", ipa: "/ʃɔːrt ˈsɜːrkɪt/", meaning: "an unintended low-resistance connection", vi: "ngắn mạch, kết nối điện trở thấp ngoài ý muốn", example: "There is a short circuit between 3.3 V and ground." },
    { id: "d6", topic: "debug", en: "open circuit", ipa: "/ˈoʊpən ˈsɜːrkɪt/", meaning: "a broken path where current cannot flow", vi: "hở mạch, đường bị đứt nên dòng điện không đi được", example: "The LED path is an open circuit." },
    { id: "d7", topic: "debug", en: "continuity", ipa: "/ˌkɑːntəˈnuːəti/", meaning: "a complete electrical path between two points", vi: "thông mạch, đường điện liên tục giữa hai điểm", example: "Check continuity from the pin to the connector." },
    { id: "d8", topic: "debug", en: "bring-up", ipa: "/ˈbrɪŋ ʌp/", meaning: "the first power-on and functional test of a new board", vi: "lần cấp nguồn và kiểm tra chức năng đầu tiên của bo mới", example: "Bring-up is scheduled for Thursday." },
    { id: "d9", topic: "debug", en: "waveform", ipa: "/ˈweɪvfɔːrm/", meaning: "the shape of a signal over time", vi: "dạng sóng, hình dạng tín hiệu theo thời gian", example: "The reset waveform looks clean." },
    { id: "d10", topic: "debug", en: "noise", ipa: "/nɔɪz/", meaning: "unwanted signal that interferes with the intended signal", vi: "nhiễu, tín hiệu không mong muốn làm ảnh hưởng tín hiệu chính", example: "The analog input has too much noise." },
  ],
  talks: [
    {
      id: "standup",
      title: "Daily standup",
      place: "Team meeting",
      goal: "Give a short status update and name a blocker",
      lines: [
        { who: "Lead", me: false, en: "Let's start the standup. What did you finish yesterday?" },
        { who: "You", me: true, en: "I finished the schematic review for the power section." },
        { who: "Lead", me: false, en: "Great. What are you working on today?" },
        { who: "You", me: true, en: "Today I'm updating the footprint for the USB connector." },
        { who: "Lead", me: false, en: "Any blockers?" },
        { who: "You", me: true, en: "Yes. I'm waiting for the latest datasheet from the supplier." },
      ],
      phrases: ["I finished...", "Today I'm working on...", "Any blockers?", "I'm waiting for..."],
      quiz: [
        { q: "Your lead asks what you finished yesterday. Which reply is best?", choices: ["Yesterday schematic.", "I finished the schematic review for the power section.", "I am finish review.", "Power section yesterday I."], answer: 1, explain: "Use past simple for finished work: I finished..." },
        { q: "You cannot continue because a file has not arrived. What should you say?", choices: ["I'm waiting for the latest datasheet.", "Give me datasheet now.", "Datasheet is problem you.", "I wait datasheet yesterday."], answer: 0, explain: "I'm waiting for... is a clear blocker statement." },
        { q: "What are you working on today? Choose the natural answer.", choices: ["Today I updating footprint.", "Today I'm updating the footprint for the USB connector.", "I update yesterday footprint.", "Footprint today working."], answer: 1, explain: "Use present continuous for work in progress." },
      ],
    },
    {
      id: "review",
      title: "Design review",
      place: "Conference room",
      goal: "Present a schematic issue and agree on a change",
      lines: [
        { who: "You", me: true, en: "Can we review the reset circuit for five minutes?" },
        { who: "Hardware engineer", me: false, en: "Sure. What did you find?" },
        { who: "You", me: true, en: "The reset pin does not have a pull-up resistor." },
        { who: "Hardware engineer", me: false, en: "Good catch. Please add a 10 kΩ resistor to 3.3 V." },
        { who: "You", me: true, en: "Will do. I'll also run ERC again after the change." },
        { who: "Hardware engineer", me: false, en: "Thanks. Send me the updated sheet when it's ready." },
      ],
      phrases: ["Can we review...?", "What did you find?", "Good catch.", "I'll run ERC again."],
      quiz: [
        { q: "You want a short review. Which sentence is polite and clear?", choices: ["Review now reset.", "Can we review the reset circuit for five minutes?", "You look reset circuit.", "Reset circuit review you must."], answer: 1, explain: "Can we review...? is a polite request." },
        { q: "A colleague notices a real problem. What can you say?", choices: ["Good catch.", "Good catch you not.", "Catch good problem.", "You catch bad."], answer: 0, explain: "Good catch means they noticed something important." },
        { q: "You will check the schematic again after editing it.", choices: ["I'll run ERC again after the change.", "I ERC yesterday change.", "ERC run I maybe.", "After change ERC I did not."], answer: 0, explain: "I'll... describes your next action." },
      ],
    },
    {
      id: "clarify",
      title: "Asking for clarification",
      place: "Desk / chat",
      goal: "Ask a colleague to explain a layout comment",
      lines: [
        { who: "You", me: true, en: "Sorry, could you clarify your comment on the clock trace?" },
        { who: "Layout engineer", me: false, en: "Of course. The trace is too close to the switching node." },
        { who: "You", me: true, en: "Do you mean I should move it to another layer?" },
        { who: "Layout engineer", me: false, en: "Yes, or increase the clearance to at least 0.3 mm." },
        { who: "You", me: true, en: "Got it. I'll update the route and send it back for review." },
        { who: "Layout engineer", me: false, en: "Perfect. Ping me when the DRC is clean." },
      ],
      phrases: ["Could you clarify...?", "Do you mean...?", "Got it.", "Ping me when..."],
      quiz: [
        { q: "You did not fully understand a comment. What should you say?", choices: ["Could you clarify your comment on the clock trace?", "Your comment is wrong always.", "Clarify you clock.", "I not understand so stop."], answer: 0, explain: "Could you clarify...? is polite and specific." },
        { q: "Do you mean I should move it? is used to...", choices: ["end the conversation", "confirm your understanding", "reject the request", "ask for a raise"], answer: 1, explain: "Do you mean...? checks that you understood correctly." },
        { q: "Got it means:", choices: ["I disagree", "I understand", "Please repeat everything", "The board is broken"], answer: 1, explain: "Got it = I understand." },
      ],
    },
    {
      id: "deadline",
      title: "Deadline discussion",
      place: "Project meeting",
      goal: "Explain a delay and propose a new date",
      lines: [
        { who: "Manager", me: false, en: "Can we still release the Gerber files on Friday?" },
        { who: "You", me: true, en: "I'm afraid we need more time. Two nets are still unrouted." },
        { who: "Manager", me: false, en: "What's causing the delay?" },
        { who: "You", me: true, en: "The connector footprint changed, so I had to reroute that area." },
        { who: "Manager", me: false, en: "When can you finish?" },
        { who: "You", me: true, en: "I can send the files on Monday morning if the review is done today." },
      ],
      phrases: ["I'm afraid we need more time.", "What's causing the delay?", "When can you finish?", "I can send the files on..."],
      quiz: [
        { q: "You cannot meet Friday. Which reply is professional?", choices: ["No Friday never.", "I'm afraid we need more time.", "Friday is bad idea you.", "I not do Friday."], answer: 1, explain: "I'm afraid... softens bad news." },
        { q: "The manager asks why the work is late. Choose the clear answer.", choices: ["The connector footprint changed, so I had to reroute that area.", "Delay because things.", "Footprint change I no.", "Reroute maybe later why."], answer: 0, explain: "Give the cause and the result." },
        { q: "I can send the files on Monday morning proposes:", choices: ["a new delivery time", "a cancelled project", "a lunch plan", "a salary change"], answer: 0, explain: "This offers a revised deadline." },
      ],
    },
    {
      id: "handoff",
      title: "Handing off a task",
      place: "Office desk",
      goal: "Pass work to a colleague with clear next steps",
      lines: [
        { who: "You", me: true, en: "Could you take over the BOM check this afternoon?" },
        { who: "Colleague", me: false, en: "Yes, I can. What should I look for?" },
        { who: "You", me: true, en: "Please confirm the part numbers and mark any missing footprints." },
        { who: "Colleague", me: false, en: "Where is the latest file?" },
        { who: "You", me: true, en: "It's in the shared folder under Rev C. I'll send you the link." },
        { who: "Colleague", me: false, en: "Thanks. I'll update you before 5 p.m." },
      ],
      phrases: ["Could you take over...?", "What should I look for?", "Please confirm...", "I'll update you before..."],
      quiz: [
        { q: "You need a colleague to continue your task. Which request is best?", choices: ["Could you take over the BOM check this afternoon?", "You do BOM now.", "BOM check is your problem.", "Take BOM you must immediately."], answer: 0, explain: "Could you take over...? is polite." },
        { q: "Please confirm the part numbers asks the colleague to...", choices: ["delete the BOM", "verify the part numbers", "order lunch", "ignore missing parts"], answer: 1, explain: "Confirm = check and make sure." },
        { q: "I'll update you before 5 p.m. means:", choices: ["I will send progress before 5 p.m.", "I will leave at 5 p.m.", "The meeting starts at 5 p.m.", "The file is late."], answer: 0, explain: "Update you = give you new information." },
      ],
    },
    {
      id: "feedback",
      title: "Giving feedback",
      place: "Review meeting",
      goal: "Comment on a layout without sounding rude",
      lines: [
        { who: "You", me: true, en: "Thanks for sending the layout. Overall, it looks solid." },
        { who: "Layout engineer", me: false, en: "Thanks. Is there anything I should change?" },
        { who: "You", me: true, en: "One suggestion: the decoupling capacitors could be closer to U4." },
        { who: "Layout engineer", me: false, en: "That makes sense. I'll move them in the next revision." },
        { who: "You", me: true, en: "Also, could we add a test point on the 1.8 V rail?" },
        { who: "Layout engineer", me: false, en: "Sure. I'll add it near the header." },
      ],
      phrases: ["Overall, it looks solid.", "One suggestion: ...", "That makes sense.", "Could we add...?"],
      quiz: [
        { q: "You want to start feedback positively.", choices: ["Overall, it looks solid.", "This layout is terrible.", "You always make mistakes.", "I hate this file."], answer: 0, explain: "Start with what works, then suggest a change." },
        { q: "One suggestion: ... is useful because it...", choices: ["sounds softer than a direct order", "ends the meeting", "rejects the design", "asks for a day off"], answer: 0, explain: "Suggestion language is professional in reviews." },
        { q: "Could we add a test point...? is a...", choices: ["polite request", "angry complaint", "joke", "final rejection"], answer: 0, explain: "Could we...? invites agreement." },
      ],
    },
  ],
  grammarGroups: [
    { id: "tenses", title: "12 tenses", blurb: "Present, past, and future forms from your STUDY_4 notes" },
    { id: "basics", title: "Foundations", blurb: "To be/have/do, parts of speech, nouns, articles, pronouns" },
    { id: "usage", title: "Sentence building", blurb: "Prepositions, modals, gerunds, quantifiers, numbers" },
    { id: "sentence", title: "Sentence patterns", blurb: "Passive voice, conditionals, questions, reported speech" },
  ],
  lessons: [],
  verbs: [
    ["arise", "arose", "arisen"], ["awake", "awoke", "awoken"], ["be", "was/were", "been"], ["bear", "bore", "born(e)"],
    ["beat", "beat", "beaten"], ["become", "became", "become"], ["begin", "began", "begun"], ["bend", "bent", "bent"],
    ["bet", "bet", "bet"], ["bind", "bound", "bound"], ["bite", "bit", "bitten"], ["bleed", "bled", "bled"],
    ["blow", "blew", "blown"], ["break", "broke", "broken"], ["bring", "brought", "brought"], ["build", "built", "built"],
    ["burn", "burnt/burned", "burnt/burned"], ["buy", "bought", "bought"], ["catch", "caught", "caught"], ["choose", "chose", "chosen"],
    ["come", "came", "come"], ["cost", "cost", "cost"], ["cut", "cut", "cut"], ["deal", "dealt", "dealt"],
    ["dig", "dug", "dug"], ["do", "did", "done"], ["draw", "drew", "drawn"], ["drink", "drank", "drunk"],
    ["drive", "drove", "driven"], ["eat", "ate", "eaten"], ["fall", "fell", "fallen"], ["feed", "fed", "fed"],
    ["feel", "felt", "felt"], ["fight", "fought", "fought"], ["find", "found", "found"], ["fly", "flew", "flown"],
    ["forget", "forgot", "forgotten"], ["forgive", "forgave", "forgiven"], ["freeze", "froze", "frozen"], ["get", "got", "got/gotten"],
    ["give", "gave", "given"], ["go", "went", "gone"], ["grow", "grew", "grown"], ["hang", "hung", "hung"],
    ["have", "had", "had"], ["hear", "heard", "heard"], ["hide", "hid", "hidden"], ["hit", "hit", "hit"],
    ["hold", "held", "held"], ["hurt", "hurt", "hurt"], ["keep", "kept", "kept"], ["know", "knew", "known"],
    ["lay", "laid", "laid"], ["lead", "led", "led"], ["learn", "learnt/learned", "learnt/learned"], ["leave", "left", "left"],
    ["lend", "lent", "lent"], ["lie (in bed)", "lay", "lain"], ["lie (tell a lie)", "lied", "lied"], ["light", "lit/lighted", "lit/lighted"],
    ["lose", "lost", "lost"], ["make", "made", "made"], ["mean", "meant", "meant"], ["meet", "met", "met"],
    ["pay", "paid", "paid"], ["put", "put", "put"], ["read", "read", "read"], ["ride", "rode", "ridden"],
    ["ring", "rang", "rung"], ["rise", "rose", "risen"], ["run", "ran", "run"], ["say", "said", "said"],
    ["see", "saw", "seen"], ["sell", "sold", "sold"], ["send", "sent", "sent"], ["set", "set", "set"],
    ["shake", "shook", "shaken"], ["shine", "shone", "shone"], ["shoot", "shot", "shot"], ["show", "showed", "shown"],
    ["shut", "shut", "shut"], ["sing", "sang", "sung"], ["sit", "sat", "sat"], ["sleep", "slept", "slept"],
    ["speak", "spoke", "spoken"], ["spend", "spent", "spent"], ["stand", "stood", "stood"], ["steal", "stole", "stolen"],
    ["swim", "swam", "swum"], ["take", "took", "taken"], ["teach", "taught", "taught"], ["tear", "tore", "torn"],
    ["tell", "told", "told"], ["think", "thought", "thought"], ["throw", "threw", "thrown"], ["understand", "understood", "understood"],
    ["wake", "woke", "woken"], ["wear", "wore", "worn"], ["win", "won", "won"], ["write", "wrote", "written"],
  ],
};

function lesson(data) {
  window.APP_DATA.lessons.push(data);
}

lesson({
  id: "present-simple", group: "tenses", title: "Present simple", vi: "Habits and facts",
  summary: "Use this tense for facts, habits, and schedules. The verb changes with the subject and sentence type.",
  uses: ["Facts: The sun rises in the East.", "Habits: I usually get up at 6 a.m.", "Schedules: The train leaves at 8 a.m. tomorrow."],
  forms: [
    { label: "Affirmative — main verb", pattern: "S + V(s/es) + O", example: "She walks every day." },
    { label: "Affirmative — to be", pattern: "S + am/is/are + O", example: "My sister is a nurse." },
    { label: "Negative — main verb", pattern: "S + do/does not + V", example: "She doesn't like durian." },
    { label: "Negative — to be", pattern: "S + am/is/are not + O", example: "She is not a bad person." },
    { label: "Question — main verb", pattern: "Do/Does + S + V?", example: "Do you often listen to the radio?" },
    { label: "Question — to be", pattern: "Am/Is/Are + S + O?", example: "Is she a doctor?" },
  ],
  notes: [
    "Third person singular: add -es after -o, -s, -ss, -ch, -x, -sh, -z (watches, goes, washes).",
    "If the verb ends in consonant + y, change y to ies (cries). If it ends in vowel + y, add -s (plays).",
    "Have becomes has with he/she/it.",
  ],
  signs: ["always, usually, often, sometimes, seldom, rarely, never", "every day/week/month", "once/twice a week"],
  examples: [
    { en: "He never forgets to do his homework." },
    { en: "Nam watches TV at 7 p.m. every day." },
  ],
  quiz: [
    { q: "She ___ to work by bus every day.", choices: ["go", "goes", "going", "gone"], answer: 1, explain: "She is third person singular, so go becomes goes." },
    { q: "___ you often listen to the radio?", choices: ["Does", "Are", "Do", "Is"], answer: 2, explain: "Questions with you use Do in the present simple." },
    { q: "Which sentence is correct?", choices: ["He don't like tea.", "He doesn't likes tea.", "He doesn't like tea.", "He not like tea."], answer: 2, explain: "Negative form: does not + base verb." },
    { q: "The baby ___ loudly at night.", choices: ["crys", "cryes", "cries", "cry"], answer: 2, explain: "Consonant + y becomes ies: cry → cries." },
  ],
});

lesson({
  id: "present-continuous", group: "tenses", title: "Present continuous", vi: "Actions happening now",
  summary: "Use this tense for actions in progress now, or for near-future plans.",
  uses: ["Action happening now: He is playing soccer now.", "After Look! or Listen!", "Always for an annoying habit: She is always borrowing our books.", "Near-future plan: Tomorrow we are taking the train to Ohio."],
  forms: [
    { label: "Affirmative", pattern: "S + am/is/are + V-ing", example: "She is walking." },
    { label: "Negative", pattern: "S + am/is/are not + V-ing", example: "He is not doing his homework now." },
    { label: "Question", pattern: "Am/Is/Are + S + V-ing?", example: "Are they studying English?" },
  ],
  notes: ["Do not use this tense with state verbs: be, know, like, love, want, understand, remember, seem."],
  signs: ["now, right now, at the moment, at present", "Look!, Listen!, Be quiet!"],
  examples: [{ en: "Look! The child is crying." }],
  quiz: [
    { q: "Listen! Someone ___ at the door.", choices: ["knock", "knocks", "is knocking", "knocked"], answer: 2, explain: "Listen! signals an action happening now." },
    { q: "Which sentence is correct?", choices: ["I am knowing the answer.", "I know the answer.", "I knowing the answer.", "I am know the answer."], answer: 1, explain: "Know is a state verb, so use the present simple." },
    { q: "They ___ English at the moment.", choices: ["study", "studies", "are studying", "studied"], answer: 2, explain: "At the moment points to the present continuous." },
  ],
});

lesson({
  id: "present-perfect", group: "tenses", title: "Present perfect", vi: "Past linked to now",
  summary: "Connects the past to the present: an action has a present result, or you talk about experience.",
  uses: ["Started in the past and still true: I have been a doctor since 2016.", "Finished, but the time is not given: My brother has lost my hat.", "Just happened: I have just finished.", "Experience: Have you ever been to Da Nang?"],
  forms: [
    { label: "Affirmative", pattern: "S + have/has + V3", example: "He has completed the assigned work." },
    { label: "Negative", pattern: "S + have/has not + V3", example: "He hasn't completed the assigned work." },
    { label: "Question", pattern: "Have/Has + S + V3?", example: "Have you completed the assigned work?" },
  ],
  notes: ["Since + a point in time; for + a period of time.", "Do not use yesterday, last week, or ago with the present perfect."],
  signs: ["since, for, just, already, yet, ever, never, recently, so far, up to now"],
  examples: [{ en: "I have lived here for 2 years." }],
  quiz: [
    { q: "I ___ here since 2019.", choices: ["live", "lived", "have lived", "am living"], answer: 2, explain: "Since + a starting point takes the present perfect." },
    { q: "She has ___ her homework already.", choices: ["finish", "finishing", "finished", "finishes"], answer: 2, explain: "Have/has + past participle." },
    { q: "Which sentence is correct?", choices: ["I have seen him yesterday.", "I saw him yesterday.", "I have saw him yesterday.", "I seen him yesterday."], answer: 1, explain: "Yesterday takes the past simple." },
  ],
});

lesson({
  id: "present-perfect-continuous", group: "tenses", title: "Present perfect continuous", vi: "Ongoing until now",
  summary: "Emphasizes a process that started in the past and continues now, or a result you can still see.",
  uses: ["Ongoing process: Micky has been learning English for 10 years.", "Present result: He is exhausted because he has been working all day."],
  forms: [
    { label: "Affirmative", pattern: "S + have/has + been + V-ing", example: "She has been working all day." },
    { label: "Negative", pattern: "S + have/has not been + V-ing", example: "She has not been working all day." },
    { label: "Question", pattern: "Have/Has + S + been + V-ing?", example: "Has she been working all day?" },
  ],
  notes: ["Unlike the present perfect, this tense stresses the process, not only the result."],
  signs: ["all day/week/month, since, for, lately"],
  examples: [{ en: "It has been raining since morning." }],
  quiz: [
    { q: "She is tired because she ___ all day.", choices: ["works", "has been working", "is work", "worked been"], answer: 1, explain: "The tiredness is the result of a long process." },
    { q: "How long ___ you been waiting?", choices: ["do", "are", "have", "did"], answer: 2, explain: "Have/Has + been + V-ing." },
  ],
});

lesson({
  id: "past-simple", group: "tenses", title: "Past simple", vi: "Finished past actions",
  summary: "Use this tense for actions that started and finished in the past. Main verbs use V2; to be uses was/were.",
  uses: ["Finished action: I went to the movie 4 days ago.", "Past habit: I used to play football when I was young.", "Sequence: I got up, brushed my teeth, and went to school.", "Second conditional: If Linh studied hard, she could pass."],
  forms: [
    { label: "Affirmative — main verb", pattern: "S + V2/ed + O", example: "I saw John last night." },
    { label: "Affirmative — to be", pattern: "S + was/were + O", example: "I was happy yesterday." },
    { label: "Negative", pattern: "S + did not + V / was/were not", example: "I didn't go to work yesterday." },
    { label: "Question", pattern: "Did + S + V? / Was/Were + S...?", example: "Did you visit James last month?" },
  ],
  notes: ["Learn irregular V2/V3 forms. See the irregular verb table in this app.", "After Did, the main verb returns to the base form."],
  signs: ["yesterday, last night/week/year, ago, in 2010"],
  examples: [{ en: "The market was not full of people yesterday." }],
  quiz: [
    { q: "I ___ John last night.", choices: ["see", "seen", "saw", "seeing"], answer: 2, explain: "See becomes saw in the past simple." },
    { q: "___ you visit James last month?", choices: ["Do", "Did", "Were", "Have"], answer: 1, explain: "Past simple questions use Did." },
    { q: "She ___ tired yesterday.", choices: ["is", "were", "was", "be"], answer: 2, explain: "She takes was." },
  ],
});

lesson({
  id: "past-continuous", group: "tenses", title: "Past continuous", vi: "Actions in progress in the past",
  summary: "An action was in progress around a time in the past.",
  uses: ["At a past clock time: I was having dinner at 7 p.m. last night.", "Interrupted action: I was working when she called.", "Parallel actions: While Peter was reading, Tom was watching TV."],
  forms: [
    { label: "Affirmative", pattern: "S + was/were + V-ing", example: "I was watching TV at 8 p.m. last night." },
    { label: "Negative", pattern: "S + was/were not + V-ing", example: "I wasn't watching TV at 9 p.m." },
    { label: "Question", pattern: "Was/Were + S + V-ing?", example: "Were you watching TV at 8 p.m.?" },
  ],
  notes: ["When often introduces the interrupting past simple action. While often goes with the past continuous."],
  signs: ["at 8 p.m. last night, when, while, as, from ... to ..."],
  examples: [{ en: "I was working when she called." }],
  quiz: [
    { q: "I ___ dinner when the phone rang.", choices: ["have", "had", "was having", "am having"], answer: 2, explain: "The dinner was in progress when the phone rang." },
    { q: "While Tom ___ TV, Peter was reading.", choices: ["watched", "was watching", "watches", "is watching"], answer: 1, explain: "Two past actions in progress use the past continuous." },
  ],
});

lesson({
  id: "past-perfect", group: "tenses", title: "Past perfect", vi: "Earlier past action",
  summary: "An action happened before another past action or before a past time.",
  uses: ["Finished before a past time: She had left by 5 p.m. yesterday.", "Earlier vs later: Before he went to bed, he had done his homework.", "Third conditional: If Mary had studied hard, she could have passed."],
  forms: [
    { label: "Affirmative", pattern: "S + had + V3", example: "I had done my homework before my dad arrived." },
    { label: "Negative", pattern: "S + had not + V3", example: "He hadn't come home when his mother got there." },
    { label: "Question", pattern: "Had + S + V3?", example: "Had the film ended when he arrived?" },
  ],
  notes: ["The earlier action takes the past perfect. The later action takes the past simple."],
  signs: ["before, after, by the time, when, until then, already"],
  examples: [{ en: "Before he went to bed, he had done his homework." }],
  quiz: [
    { q: "When I arrived, the film ___.", choices: ["already started", "had already started", "has already started", "starts"], answer: 1, explain: "The film started before I arrived." },
    { q: "Before she went out, she ___ lunch.", choices: ["had cooked", "cooks", "has cook", "cooking"], answer: 0, explain: "Cooking happened before she went out." },
  ],
});

lesson({
  id: "past-perfect-continuous", group: "tenses", title: "Past perfect continuous", vi: "Duration before a past point",
  summary: "Emphasizes a process that continued up to another past action or time.",
  uses: ["Process before another past action: Jelly had been working for three hours when the boss telephoned.", "Duration up to a past time: We had been waiting until midnight."],
  forms: [
    { label: "Affirmative", pattern: "S + had been + V-ing", example: "Jelly had been working for three hours when the boss telephoned." },
    { label: "Negative", pattern: "S + had not been + V-ing", example: "I had not been talking to Anna when I saw her." },
    { label: "Question", pattern: "Had + S + been + V-ing?", example: "Had she been playing soccer for two hours?" },
  ],
  notes: ["Use this tense when the length of the earlier process matters."],
  signs: ["for, since, until then, by the time, before"],
  examples: [{ en: "They had been living there for 10 years before they moved." }],
  quiz: [
    { q: "He was tired because he ___ all morning.", choices: ["had been running", "runs", "has run", "is running"], answer: 0, explain: "The process continued before a past state." },
  ],
});

lesson({
  id: "future-simple", group: "tenses", title: "Future simple", vi: "Will + base verb",
  summary: "Will + V is used for predictions, decisions made now, promises, offers, and the result clause of first conditionals.",
  uses: ["Prediction: Amy thinks it will be sunny.", "Decision at the moment of speaking: Amy will bring coffee to you.", "Promise or refusal: Amy won't help you anymore.", "First conditional: If John doesn't hurry, he will be late."],
  forms: [
    { label: "Affirmative", pattern: "S + will/shall + V", example: "I will go to Tam Dao on the weekend." },
    { label: "Negative", pattern: "S + will not / won't + V", example: "I won't go to Tam Dao on the weekend." },
    { label: "Question", pattern: "Will/Shall + S + V?", example: "Will you go to Tam Dao on the weekend?" },
  ],
  notes: ["Fixed plans often use be going to or the present continuous, not only will."],
  signs: ["tomorrow, next week/month/year, in + time"],
  examples: [{ en: "If it rains, I will stay at home." }],
  quiz: [
    { q: "The phone is ringing. I ___ answer it.", choices: ["answer", "will answer", "answered", "answering"], answer: 1, explain: "A decision made now uses will." },
    { q: "If she comes, I ___ go with her.", choices: ["will", "would have", "am", "did"], answer: 0, explain: "The result clause of a first conditional uses will." },
  ],
});

lesson({
  id: "future-continuous", group: "tenses", title: "Future continuous", vi: "In progress at a future time",
  summary: "An action will be in progress at a specific future time.",
  uses: ["At a future clock time: I'll be staying at home at 9 a.m. tomorrow.", "In progress when another action happens: Jenny will be waiting when the plane lands."],
  forms: [
    { label: "Affirmative", pattern: "S + will be + V-ing", example: "I'll be staying at home at 9 a.m. tomorrow." },
    { label: "Negative", pattern: "S + will not be + V-ing", example: "I won't be staying at home at 9 a.m. tomorrow." },
    { label: "Question", pattern: "Will + S + be + V-ing?", example: "Will she be staying at home at 8 a.m. tomorrow?" },
  ],
  notes: ["This tense stresses an action in progress, not a completed action."],
  signs: ["at this time tomorrow, at 9 a.m. next Monday, when + present simple"],
  examples: [{ en: "This time next Sunday, we will be going camping." }],
  quiz: [
    { q: "At 8 p.m. tonight, I ___ dinner.", choices: ["will be having", "will have had", "have", "had"], answer: 0, explain: "At a future time, the action will be in progress." },
  ],
});

lesson({
  id: "future-perfect", group: "tenses", title: "Future perfect", vi: "Finished before a future time",
  summary: "An action will be finished before a future time or before another future action.",
  uses: ["Finished before a time: She will have finished the homework by 8 o'clock.", "Finished before another action: When my father comes back, I will have done my homework."],
  forms: [
    { label: "Affirmative", pattern: "S + will have + V3", example: "I will have finished my homework by Saturday." },
    { label: "Negative", pattern: "S + will not have + V3", example: "I won't have finished my homework by Saturday." },
    { label: "Question", pattern: "Will + S + have + V3?", example: "Will she have finished her homework by Saturday?" },
  ],
  notes: ["Time clauses use the present simple: When he comes, not When he will come."],
  signs: ["by, by the time, by the end of + future time"],
  examples: [{ en: "They will have completed the assignment by the end of January." }],
  quiz: [
    { q: "By 2028, she ___ here for 10 years.", choices: ["will live", "will have lived", "lives", "lived"], answer: 1, explain: "By + a future time takes the future perfect." },
  ],
});

lesson({
  id: "future-perfect-continuous", group: "tenses", title: "Future perfect continuous", vi: "Duration up to a future time",
  summary: "Emphasizes how long a process will have continued up to a future time.",
  uses: ["By this August, Tony will have been studying here for 2 years."],
  forms: [
    { label: "Affirmative", pattern: "S + will have been + V-ing", example: "By this August, Tony will have been studying for 2 years at this school." },
    { label: "Negative", pattern: "S + will not have been + V-ing", example: "By June, I will not have been working here for 5 years." },
    { label: "Question", pattern: "Will + S + have been + V-ing?", example: "Will James have been living in this house for 10 years by next week?" },
  ],
  notes: ["Often used with for + duration and by / by the time."],
  signs: ["for + duration, by / by the time / by then"],
  examples: [{ en: "By the end of this month, Jelly will have been working here for 5 years." }],
  quiz: [
    { q: "By next year, I ___ English for 3 years.", choices: ["will have been learning", "learn", "learned", "will learn been"], answer: 0, explain: "This stresses a process continuing up to a future time." },
  ],
});

lesson({
  id: "be-have-do", group: "basics", title: "To be, to have, to do", vi: "Core verbs",
  summary: "Be, have, and do can be main verbs or auxiliary verbs that build tenses, negatives, and questions.",
  uses: ["To be: I am, you are, he/she/it is, we/they are.", "Have as a main verb: I have a sister. Third person: has.", "Have as an auxiliary: I have finished. Have you finished?", "Do as a main verb: She does her homework. Do as an auxiliary: Do you go there often? I do know the answer."],
  forms: [
    { label: "To be in the present", pattern: "I am / you are / he is", example: "I'm a student. She's a nurse." },
    { label: "Main verb have", pattern: "S + have/has + O", example: "Jim has a big house." },
    { label: "Have got", pattern: "S + have/has got + O", example: "I have got a sister." },
    { label: "Emphatic do", pattern: "S + do/does/did + V", example: "I do know the answer." },
  ],
  notes: ["Have got is common in British English. Question: Have you got a sister?", "Do not confuse main-verb do with auxiliary do."],
  signs: ["am/is/are, have/has, do/does/did"],
  examples: [{ en: "Do you go there often?" }],
  quiz: [
    { q: "My sister ___ a nurse.", choices: ["am", "are", "is", "be"], answer: 2, explain: "Sister takes is." },
    { q: "___ you go there often?", choices: ["Are", "Do", "Have", "Is"], answer: 1, explain: "Questions with a main verb use Do." },
    { q: "She ___ her homework every evening.", choices: ["do", "does", "doing", "is do"], answer: 1, explain: "Main verb do becomes does with she." },
  ],
});

lesson({
  id: "parts-of-speech", group: "basics", title: "Parts of speech", vi: "Word classes",
  summary: "Every word belongs to one or more word classes. Changing word class helps you write and speak accurately.",
  uses: ["Noun: person, place, thing, idea — decision, city.", "Pronoun: replaces a noun — I, she, they.", "Verb: action or state — increase, live.", "Adjective: describes a noun — a pink hat.", "Adverb: describes a verb, adjective, or whole sentence — quietly, clearly.", "Preposition: shows relation — on the table, in 2010.", "Conjunction: joins — and, but, because.", "Interjection: emotion — Wow! Great!"],
  forms: [
    { label: "Noun → Verb", pattern: "bottle (n) / bottle (v)", example: "She bottles the juice." },
    { label: "Adjective → Adverb", pattern: "Adj + -ly", example: "quiet → quietly" },
    { label: "Adjective → Noun", pattern: "happy → happiness", example: "Happiness is important." },
  ],
  notes: ["The same word can be more than one part of speech: increase can be a verb or a noun.", "Adverbs usually come before a main verb, but after to be."],
  signs: ["Ask: is this word acting as a noun, verb, or adjective?"],
  examples: [{ en: "The gasoline price increased last week." }],
  quiz: [
    { q: "In 'She sings beautifully', beautifully is a...", choices: ["Noun", "Adjective", "Adverb", "Preposition"], answer: 2, explain: "Beautifully describes the verb sings." },
    { q: "Quiet → ?", choices: ["quietnessly", "quietly", "quietful", "quieting"], answer: 1, explain: "Adjective + ly = adverb." },
  ],
});

lesson({
  id: "plurals", group: "basics", title: "Singular and plural nouns", vi: "One and many",
  summary: "Two or more is plural. Most nouns add -s; some add -es or change form.",
  uses: ["Add -s: bottle → bottles, cup → cups.", "Add -es after -o, -x, -s, -z, -ch, -sh: box → boxes, watch → watches, bus → buses.", "Exceptions ending in -o that only add -s: piano → pianos, photo → photos, radio → radios, video → videos.", "Irregular: man → men, child → children, foot → feet, tooth → teeth, person → people.", "Unchanged: sheep, deer, aircraft, fish (usually)."],
  forms: [
    { label: "Regular", pattern: "noun + s", example: "one window → two windows" },
    { label: "-es", pattern: "noun + es", example: "one box → two boxes" },
    { label: "Irregular", pattern: "vowel or form change", example: "one child → two children" },
  ],
  notes: ["Uncountable nouns do not take -s: information, advice, furniture."],
  signs: ["a/an with singular countable nouns; these/those/many with plurals"],
  examples: [{ en: "There are three watches on the desk." }],
  quiz: [
    { q: "What is the plural of box?", choices: ["boxs", "boxes", "boxies", "box"], answer: 1, explain: "Nouns ending in -x add -es." },
    { q: "What is the plural of child?", choices: ["childs", "childes", "children", "childrens"], answer: 2, explain: "Child is irregular." },
    { q: "What is the plural of photo?", choices: ["photoes", "photos", "photies", "photo"], answer: 1, explain: "Photo is an exception and only adds -s." },
  ],
});

lesson({
  id: "articles", group: "basics", title: "Articles a / an / the", vi: "A, an, and the",
  summary: "A/an is used when the listener does not know the exact item. The is used when both people know which item you mean.",
  uses: ["An before a vowel sound: an aircraft, an hour, an uncle.", "A before a consonant sound: a university, a uniform (sounds like /j/).", "The: already mentioned, unique, or superlative.", "Do not use a/an with plurals or uncountable nouns: a books is wrong."],
  forms: [
    { label: "A", pattern: "a + consonant sound", example: "a book, a university" },
    { label: "An", pattern: "an + vowel sound", example: "an apple, an hour" },
    { label: "The", pattern: "the + specific noun", example: "The book on the table is mine." },
  ],
  notes: ["A/an also appears in a lot of, a couple, a hundred, $5 a kilo, 4 times a day.", "Choose a/an by sound, not only by spelling."],
  signs: ["first mention → a/an; later mention → the"],
  examples: [{ en: "I saw a dog. The dog was small." }],
  quiz: [
    { q: "She waited for ___ hour.", choices: ["a", "an", "the a", "some"], answer: 1, explain: "Hour begins with a vowel sound because h is silent." },
    { q: "He is ___ university student.", choices: ["an", "a", "the a", "none"], answer: 1, explain: "University begins with a /j/ sound, so use a." },
    { q: "Please close ___ door. (the door in this room)", choices: ["a", "an", "the", "some"], answer: 2, explain: "Both people know which door, so use the." },
  ],
});

lesson({
  id: "pronouns", group: "basics", title: "Personal pronouns", vi: "I, you, he, she",
  summary: "Pronouns replace nouns to avoid repetition. They have subject and object forms.",
  uses: ["First person: I / we — the speaker.", "Second person: you — the listener, singular and plural.", "Third person: he, she, it, they.", "Object forms: me, you, him, her, it, us, them.", "Possessives: my/mine, your/yours, his, her/hers, its, our/ours, their/theirs."],
  forms: [
    { label: "Subject", pattern: "I, you, he, she, it, we, they", example: "She lives in Hue." },
    { label: "Object", pattern: "me, you, him, her, it, us, them", example: "Please call me." },
    { label: "Possessive adjective", pattern: "my, your, his, her, its, our, their + noun", example: "This is her book." },
  ],
  notes: ["Always capitalize I.", "Its = belonging to it; it's = it is / it has."],
  signs: ["Avoid repeating a name: Nam is a doctor. He works at a hospital."],
  examples: [{ en: "They invited us to their house." }],
  quiz: [
    { q: "Lan is my sister. ___ is a teacher.", choices: ["He", "She", "It", "They"], answer: 1, explain: "Lan is female, so use She." },
    { q: "Please give the book to ___.", choices: ["I", "me", "my", "mine"], answer: 1, explain: "After to, use the object pronoun me." },
    { q: "This is ___ bag. (belonging to me)", choices: ["I", "me", "my", "mine bag"], answer: 2, explain: "My comes before a noun." },
  ],
});

lesson({
  id: "prepositions", group: "usage", title: "Prepositions", vi: "At, on, in, and more",
  summary: "A preposition links words. It is usually followed by an object.",
  uses: ["Time: at 7 a.m., on Monday, in July / in 2024 / in summer.", "Place: at the airport, in Ho Chi Minh City, on the table.", "Movement: go to school, walk into the room, climb onto the roof.", "Manner: with a key, without help, because of the rain, instead of coffee."],
  forms: [
    { label: "After to be", pattern: "be + prep + noun", example: "The book is on the table." },
    { label: "After a verb", pattern: "verb + prep", example: "He listens to music." },
    { label: "After an adjective", pattern: "adj + prep", example: "I am worried about the exam." },
  ],
  notes: ["In with months/years/large places; on with days and surfaces; at with clock times and small points.", "On means on a surface and touching it; above/over means higher, not necessarily touching."],
  signs: ["Learn at / on / in first"],
  examples: [{ en: "I live in Ho Chi Minh City." }],
  quiz: [
    { q: "The meeting is ___ 9 a.m.", choices: ["in", "on", "at", "to"], answer: 2, explain: "Clock times take at." },
    { q: "I was born ___ 2001.", choices: ["at", "on", "in", "to"], answer: 2, explain: "Years take in." },
    { q: "She is interested ___ music.", choices: ["on", "in", "at", "for"], answer: 1, explain: "The phrase is interested in." },
  ],
});

lesson({
  id: "modals", group: "usage", title: "Modal verbs", vi: "Can, must, should",
  summary: "Can, could, may, might, must, have to, should, ought to, will, and would are followed by a base verb and do not take -s.",
  uses: ["Can: ability or informal permission. Could: past ability, or more polite.", "May/might: possibility; May I...? asks permission.", "Must: obligation or strong certainty. Mustn't: prohibition.", "Have to: obligation from rules or circumstances. Don't have to: not necessary.", "Should / ought to: advice. Will/would: future, offers, requests."],
  forms: [
    { label: "Affirmative", pattern: "S + modal + V", example: "She can cook meals." },
    { label: "Negative", pattern: "S + modal + not + V", example: "You mustn't smoke here." },
    { label: "Question", pattern: "Modal + S + V?", example: "Could you repeat your name, please?" },
  ],
  notes: ["Wrong: She cans do it. Right: She can do it.", "Do not use to after a modal, except ought to and have to."],
  signs: ["can, could, may, might, must, should, will, would"],
  examples: [{ en: "All students must hand in their assignments before 18 August." }],
  quiz: [
    { q: "Which sentence is correct?", choices: ["She cans swim.", "She can swims.", "She can swim.", "She can to swim."], answer: 2, explain: "Modal + base verb, with no -s." },
    { q: "You ___ smoke here. It's forbidden.", choices: ["mustn't", "don't have to", "shouldn't to", "can't to"], answer: 0, explain: "Mustn't means it is prohibited." },
    { q: "You ___ wear a uniform. It's not necessary.", choices: ["mustn't", "don't have to", "can't", "must"], answer: 1, explain: "Don't have to means it is not required." },
  ],
});

lesson({
  id: "gerund-infinitive", group: "usage", title: "Gerunds and infinitives", vi: "V-ing and to V",
  summary: "V-ing can act as a noun. To V can also be a subject or object. Each verb prefers one pattern.",
  uses: ["V-ing as subject: Doing exercise is good for you.", "V-ing after like, enjoy, finish: She enjoys meeting new people.", "V-ing after a preposition: crazy about playing tennis, dreams of being a star.", "To V after want, hope, decide, agree, plan: She hopes to go to university.", "Phrases with V-ing: be busy, feel like, can't stand, it's no use."],
  forms: [
    { label: "Gerund", pattern: "V-ing as a noun", example: "Swimming is my favourite sport." },
    { label: "To-infinitive", pattern: "to + V", example: "I want to learn English." },
    { label: "Bare infinitive", pattern: "modal / make / let + V", example: "The boss made us work hard." },
  ],
  notes: ["Make/let + object + base verb: made us work, not made us to work.", "Stop to V = pause in order to do something else; stop V-ing = end the current action."],
  signs: ["enjoy/finish/mind + V-ing", "want/need/hope + to V"],
  examples: [{ en: "Playing football is his favourite activity." }],
  quiz: [
    { q: "She enjoys ___ new people.", choices: ["meet", "to meet", "meeting", "met"], answer: 2, explain: "Enjoy + V-ing." },
    { q: "I want ___ English.", choices: ["learn", "learning", "to learn", "learned"], answer: 2, explain: "Want + to V." },
    { q: "I'm interested in ___ abroad.", choices: ["study", "to study", "studying", "studied"], answer: 2, explain: "After a preposition, use V-ing." },
  ],
});

lesson({
  id: "quantifiers", group: "usage", title: "Quantifiers", vi: "Some, any, much, many",
  summary: "Some, any, much, many, little, few, both, each, every, either, and neither show quantity.",
  uses: ["Some in affirmatives; any in negatives and questions.", "Many + plural countable nouns; much + uncountable nouns.", "A few / a little: a small amount that is enough. Few / little: almost not enough.", "Both: the two. Each/every: one by one. Either: one of two. Neither: not one of two."],
  forms: [
    { label: "Countable", pattern: "many / a few / few + plural noun", example: "There aren't many glasses left." },
    { label: "Uncountable", pattern: "much / a little / little + uncountable", example: "I have little time." },
    { label: "Both / either / neither", pattern: "both / either / neither + noun", example: "Neither of them is married." },
  ],
  notes: ["Every and each take a singular verb: Everyone is ready.", "Neither A nor B usually agrees with the nearer noun."],
  signs: ["some/any, much/many, few/little"],
  examples: [{ en: "There isn't any milk in the fridge." }],
  quiz: [
    { q: "There aren't ___ books on the shelf.", choices: ["some", "any", "much", "a"], answer: 1, explain: "Negative sentences use any." },
    { q: "How ___ water do you need?", choices: ["many", "few", "much", "a few"], answer: 2, explain: "Water is uncountable, so use much." },
    { q: "___ of them is married.", choices: ["Neither", "Both", "Many", "Few"], answer: 0, explain: "Neither of + plural noun takes a singular verb." },
  ],
});

lesson({
  id: "numbers", group: "usage", title: "Cardinal and ordinal numbers", vi: "One vs first",
  summary: "Cardinal numbers count: one, two, three. Ordinal numbers show order: first, second, third, and are used for dates and floors.",
  uses: ["Cardinals count quantity: forty-three dollars.", "Ordinals: the fifth of October, the twenty-eighth of February.", "Floors: I live on the fifth floor."],
  forms: [
    { label: "Cardinal", pattern: "one, two, three, twenty-one", example: "There are 21 students." },
    { label: "Ordinal", pattern: "first, second, third, fifth, twenty-eighth", example: "This is my first lesson." },
  ],
  notes: ["1st first, 2nd second, 3rd third, 5th fifth, 8th eighth, 9th ninth, 12th twelfth."],
  signs: ["How many → cardinal; dates and ranking → ordinal"],
  examples: [{ en: "I live on the fifth floor." }],
  quiz: [
    { q: "How do you say 5 October?", choices: ["the five of October", "the fifth of October", "October five", "fifth October the"], answer: 1, explain: "Dates use ordinal numbers: the fifth of October." },
    { q: "What is the ordinal form of 3?", choices: ["threeth", "third", "three", "thrid"], answer: 1, explain: "3 → third." },
  ],
});

lesson({
  id: "passive", group: "sentence", title: "Passive voice", vi: "Be + past participle",
  summary: "The passive emphasizes the receiver of the action: S + be + V3. Be changes with the tense.",
  uses: ["When the doer is unknown or unimportant: My motorbike was stolen last night.", "Present simple: Dishes are often washed by my mother.", "Continuous: A cake is being made.", "Perfect: His car has been washed.", "Modal: This must be done before Christmas."],
  forms: [
    { label: "General pattern", pattern: "S + be + V3 (+ by ...)", example: "The cake was made by me." },
    { label: "Present continuous", pattern: "am/is/are being + V3", example: "A cake is being made by her." },
    { label: "Future simple", pattern: "will be + V3", example: "The dogs will be fed." },
    { label: "Modal", pattern: "modal + be + V3", example: "This must be done today." },
  ],
  notes: ["By + the person or thing that does the action. With + a tool: The door was opened with a key.", "Need doing = need to be done.", "They/people/someone is often omitted in the passive."],
  signs: ["by + agent"],
  examples: [{ en: "That washing machine was bought by my mother in 2010." }],
  quiz: [
    { q: "The cake ___ by her yesterday.", choices: ["made", "was made", "is make", "making"], answer: 1, explain: "Past passive: was/were + V3." },
    { q: "English ___ in many countries.", choices: ["speaks", "is spoken", "spoken", "is speaking"], answer: 1, explain: "Present simple passive: is/are + V3." },
    { q: "This work must ___ today.", choices: ["do", "be done", "done", "being do"], answer: 1, explain: "Modal + be + V3." },
  ],
});

lesson({
  id: "conditionals", group: "sentence", title: "Conditionals", vi: "If clauses",
  summary: "A conditional has an if-clause and a result clause. The two parts can switch places; if the result comes first, no comma is needed.",
  uses: ["Type 1 — possible: If she comes, I will go with her.", "Type 2 — unreal now or later: If I were rich, I would travel.", "Type 3 — unreal past: If he had told me the truth, I would have helped him.", "Mixed: If I had studied, I would have my driving license now."],
  forms: [
    { label: "Type 1", pattern: "If + present simple, will + V", example: "If it rains, I will stay at home." },
    { label: "Type 2", pattern: "If + past simple, would + V", example: "If I had time, I would help you." },
    { label: "Type 3", pattern: "If + past perfect, would have + V3", example: "If he had told me, I would have helped him." },
    { label: "Mixed 3-2", pattern: "If + had V3, would + V", example: "If we had looked at the map, we wouldn't be lost now." },
  ],
  notes: ["Type 2 often uses were for every subject: If I were you...", "Do not put will directly after If in a type 1 conditional."],
  signs: ["if, unless"],
  examples: [{ en: "If John doesn't hurry, he will be late." }],
  quiz: [
    { q: "If she ___, I will go with her.", choices: ["come", "comes", "came", "will come"], answer: 1, explain: "Type 1: If + present simple." },
    { q: "If I ___ you, I would apologize.", choices: ["am", "was being", "were", "will be"], answer: 2, explain: "Type 2 often uses were." },
    { q: "If he had studied, he ___ the exam.", choices: ["will pass", "would pass", "would have passed", "passes"], answer: 2, explain: "Type 3: would have + V3." },
  ],
});

lesson({
  id: "questions", group: "sentence", title: "Yes/No and Wh- questions", vi: "Asking questions",
  summary: "Yes/No questions invert the auxiliary. Wh- questions add a question word at the start.",
  uses: ["Yes/No with do/does/did: Do they smoke? Does she work here?", "Yes/No with to be: Are you ready?", "Yes/No with a modal: Can we stay? Should they stop?", "Wh-: What, Who, When, Where, Why, Which, How, How long, How often, How many.", "Indirect questions keep statement word order: Could you tell me what time it is?"],
  forms: [
    { label: "Do/Does/Did", pattern: "Do/Does/Did + S + V?", example: "Do you drink coffee?" },
    { label: "Wh- + auxiliary", pattern: "Wh- + aux + S + V?", example: "Where do you live?" },
    { label: "Indirect question", pattern: "Could you tell me + Wh- + S + V", example: "Could you tell me where the station is?" },
  ],
  notes: ["After do/does/did and a modal, the main verb is the base form, without to: Do you drink, not Do you to drink.", "If Who is the subject, do not invert: Who called you?"],
  signs: ["what, where, when, why, who, how"],
  examples: [{ en: "What time did you leave home yesterday?" }],
  quiz: [
    { q: "Which sentence is correct?", choices: ["Do you to drink coffee?", "Do you drink coffee?", "Do you drinking coffee?", "You do drink coffee?"], answer: 1, explain: "Do + subject + base verb." },
    { q: "___ do you live?", choices: ["What", "Where", "Who", "Why are"], answer: 1, explain: "Where asks about place." },
    { q: "Could you tell me what time ___?", choices: ["is it", "it is", "it is?", "does it"], answer: 1, explain: "Indirect questions use statement order: what time it is." },
  ],
});

lesson({
  id: "reported-speech", group: "sentence", title: "Reported speech", vi: "Say and tell",
  summary: "Direct speech repeats the exact words. Reported speech repeats the meaning and usually shifts tense, pronouns, and time words.",
  uses: ["Said / told: Nam said (that) he was tired. Nam told me (that) he was tired.", "Tense shift: present → past; will → would; can → could; past simple → past perfect.", "Yes/No: asked if/whether. “Are you hungry?” → She asked if I was hungry.", "Wh-: asked + Wh- + S + V. “Where do you live?” → He asked where I lived.", "Commands: told/asked + object + (not) to V. “Open the door.” → He told me to open the door."],
  forms: [
    { label: "Statement", pattern: "S + said/told + (that) + S + shifted verb", example: "She said that she was busy." },
    { label: "Yes/No", pattern: "asked + if/whether + S + V", example: "He asked whether I had finished." },
    { label: "Command", pattern: "told/asked + O + to V", example: "She ordered me to shut down the music." },
  ],
  notes: ["Told needs a listener object; said does not.", "Today → that day; tomorrow → the next day; yesterday → the day before; here → there.", "Should/could/might/would/must usually stay the same."],
  signs: ["said, told, asked, wondered"],
  examples: [{ en: "Lan asked how the weather was." }],
  quiz: [
    { q: "“I am tired,” she said. → She said that she ___ tired.", choices: ["is", "was", "were", "be"], answer: 1, explain: "Present simple shifts to past simple." },
    { q: "“Are you hungry?” Mom asked. → Mom asked if I ___ hungry.", choices: ["am", "was", "were being", "be"], answer: 1, explain: "Yes/No reports use asked if + statement order + tense shift." },
    { q: "“Open the door,” he said. → He told me ___ the door.", choices: ["open", "opening", "to open", "opened"], answer: 2, explain: "Reported commands: told + object + to V." },
  ],
});
