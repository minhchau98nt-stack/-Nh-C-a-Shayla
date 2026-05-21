
import { StoryTemplate } from "../types";
import { NEBULA_CHAPTER_22 } from "./sampleChapters";

export const GENRE_TEMPLATES: Record<string, StoryTemplate[]> = {
  "Khoa học viễn tưởng": [
    {
      name: "Dự án Nebula",
      world: {
        name: "Elysion City",
        type: "Cyberpunk / Sci-Fi",
        scale: "Thành phố nổi",
        era: "Thế kỷ 22",
        rules: [
          "Tất cả cư dân được định danh bằng mã mống mắt.",
          "Điểm cống hiến là đơn vị tiền tệ duy nhất.",
          "Sở hữu cá nhân bị hạn chế, mọi thứ thuộc về các đại tập đoàn như Nebula."
        ],
        description: "Một siêu đô thị lấp lánh dưới bầu trời nhân tạo, nơi công nghệ cao và cuộc sống thấp kém đan xen.",
        locations: [
          { id: "neb1", name: "Tòa nhà Nebula", description: "Trụ sở chính của tập đoàn Nebula.", details: "" },
          { id: "neb2", name: "Khu vực Thiên Vân", description: "Khu dân cư hạng S dành cho giới thượng lưu.", details: "" }
        ]
      },
      characters: [
        {
          id: "cb1",
          name: "Cố Bạch",
          role: "Nhân vật chính",
          age: "28",
          appearance: "Cao 1m85, đồ âu chỉn chu, khí chất lạnh lùng.",
          description: "Người thừa kế tập đoàn Cố thị, lạnh lùng, dứt khoát, luôn tìm kiếm sự kiểm soát tuyệt đối.",
          traits: ["Lạnh lùng", "Kiểm soát", "Thâm trầm"],
          history: "Lớn lên trong nhung lụa nhưng thiếu vắng tình thương.",
        },
        {
          id: "tk1",
          name: "Tiêu Khả",
          role: "Nữ chính",
          age: "22",
          appearance: "Nhỏ nhắn, hay mặc đồ ngủ hình thú, nụ cười rạng rỡ.",
          description: "Một cô gái mang năng lượng rực rỡ, thích âm nhạc và sự tự do.",
          traits: ["Lạc quan", "Năng lượng", "Tự do"],
          history: "Sống trong căn penthouse của Cố Bạch.",
        }
      ],
      system: "• Hệ thống quản gia AI tích hợp trong mọi căn hộ, giám sát mọi hoạt động của cư dân.",
      mainPlot: "• Cuộc đối đấu giữa trật tự sắt đá của Cố Bạch và tâm hồn tự do của Tiêu Khả trong bối cảnh âm mưu tập đoàn.",
      style: "• Hiện đại, tinh tế, miêu tả tâm lý sâu sắc.",
      difficulty: "Khó",
      suggestions: "• Bắt đầu bằng việc Cố Bạch bỏ cuộc họp để về xem Tiêu Khả đang làm gì.",
      chapters: Array.from({ length: 21 }, (_, i) => ({
        id: `prev-${i+1}`,
        number: i + 1,
        title: `Hồi ức chương ${i + 1}`,
        content: `Tóm tắt nội dung chương ${i + 1}...`,
        createdAt: Date.now()
      })).concat([
        {
          id: "neb-ch22",
          number: 22,
          title: "Sóng Âm Náo Nhiệt",
          content: NEBULA_CHAPTER_22,
          createdAt: Date.now()
        }
      ])
    }
  ],
  "Tiên hiệp": [
    {
      world: {
        name: "Cửu Châu Đại Lục",
        type: "Tiên hiệp",
        scale: "Đa lục địa",
        era: "Cổ đại tu chân",
        rules: [
          "Đại lục tu tiên chia 9 châu, tông môn thống trị, phàm nhân bị bóc lột linh thạch.",
          "'Thiên đạo' có quy tắc, ai nghịch thiên sẽ bị kiếp lôi.",
          "Linh khí tập trung ở các linh mạch do đại tông môn chiếm hữu."
        ],
        description: "Một thế giới rộng lớn nơi sức mạnh quyết định tất cả, tu sĩ tranh giành thiên địa linh khí.",
        locations: [
          { id: "loc1", name: "Thanh Vân Môn", description: "Tông môn hàng đầu của Thanh Châu.", details: "" },
          { id: "loc2", name: "Hắc Long Đầm", description: "Vùng đất cấm kỵ chứa đầy chướng khí.", details: "" }
        ]
      },
      characters: [
        {
          id: "cp1",
          name: "Lâm Phong",
          role: "Nhân vật chính",
          age: "20",
          appearance: "Gương mặt thanh tú nhưng ánh mắt sắc sảo.",
          description: "Xuất thân thấp kém, đầu óc thực dụng, trọng lời hứa nhưng không thánh mẫu.",
          traits: ["Tỉnh táo", "Quyết đoán", "Cẩn trọng"],
          history: "Từng là nô gia của một tiểu gia tộc, vô tình nhặt được bí tịch.",
        },
        {
          id: "cp2",
          name: "Trương Lão",
          role: "Tiền bối / Hỗ trợ",
          age: "Hàng ngàn tuổi",
          appearance: "Dạng linh hồn hư ảo, mặc cổ phục.",
          description: "Một hồn ma trong nhẫn, tính tình cổ quái, kiến thức uyên bác.",
          traits: ["Uyên bác", "Cổ quái", "Bí ẩn"],
          history: "Cựu tông chủ một tông môn cổ đại bị diệt vong.",
        }
      ],
      system: "• 'Bí lục' hấp thụ công pháp tàn khuyết để tự hoàn thiện; giới hạn: cần 'nhân quả' làm nhiên liệu.",
      mainPlot: "• Từ ngoại môn -> tranh đoạt bí cảnh -> lật tẩy âm mưu tông chủ -> bước lên con đường nghịch thiên.",
      style: "• Hài nhẹ + đấu trí + tàn khốc vừa phải. Logic tu luyện chặt chẽ.",
      difficulty: "Trung bình",
      suggestions: "• Nhân vật chính nhặt được mảnh bản đồ bí cảnh nhưng bị theo dõi bởi đệ tử nội môn."
    },
    {
      world: {
        name: "Thần Châu",
        type: "Tiên hiệp cổ điển",
        scale: "Thế giới tu chân",
        era: "Cổ đại",
        rules: ["Luyện Khí -> Trúc Cơ -> Kim Đan -> Nguyên Anh", "Tài nguyên tu tiên cực kỳ khan hiếm"],
        description: "Thế giới tu chân cổ điển, nơi tu sĩ tranh giành đến chết vì một viên đan dược.",
        locations: []
      },
      characters: [
        {
          id: "cp3",
          name: "Diệp Thần",
          role: "Nhân vật chính",
          age: "24",
          appearance: "Sơ mi trắng, quần tây đen, phong thái đĩnh đạc.",
          description: "Một kẻ xuyên không mang theo tư duy hiện đại, lạnh lùng và lý trí.",
          traits: ["Lý trí", "Lạnh lùng"],
          history: "Xuyên không từ hiện đại.",
        }
      ],
      system: "• Bình Gốm Bí Ẩn: Có khả năng ngưng tụ linh dịch, giúp rút ngắn thời gian tu luyện và nâng cấp thảo dược.",
      mainPlot: "• Bắt đầu từ một tiểu gia tộc, gia nhập tông môn hạ đẳng, từng bước leo lên đỉnh phong thế giới.",
      style: "• Hùng tráng, logic, tập trung vào quá trình tu luyện gian khổ.",
      difficulty: "Trung bình",
      suggestions: "• Cho nhân vật chính vô tình nhặt được bí tịch trong hang động khi đang bị truy sát."
    }
  ],
  "Mạt thế": [
    {
      world: {
        name: "Địa Cầu Hoang Tàn",
        type: "Mạt thế",
        scale: "Toàn cầu",
        era: "Hậu tận thế",
        rules: ["Virus biến dị", "Luật rừng thượng đẳng"],
        description: "Đại dịch khiến đô thị tan rã, trật tự mới do các phe phái kiểm soát tài nguyên.",
        locations: []
      },
      characters: [
        {
          id: "cp4",
          name: "Trần Hùng",
          role: "Nhân vật chính",
          age: "35",
          appearance: "Râu quai nón, nhiều vết sẹo chiến đấu, mặc đồ rằn ri.",
          description: "Tỉnh táo, có kinh nghiệm sinh tồn dày dạn.",
          traits: ["Sinh tồn", "Tỉnh táo"],
          history: "Cựu đặc nhiệm.",
        }
      ],
      system: "• Dị năng 'Đánh dấu tài nguyên/địch' có thời gian hồi chiêu ngắn.",
      mainPlot: "• Gom đội -> tìm căn cứ -> xung đột giữa các phe phái -> lộ nguyên nhân thật sự của mạt thế.",
      style: "• Căng thẳng, nhịp độ nhanh, nhiều quyết định đạo đức khó khăn.",
      difficulty: "Khó",
      suggestions: "• Một đồng đội bị nghi nhiễm virus nhưng lại là người duy nhất giữ chìa khóa kho lương."
    }
  ],
  "Xuyên không / Niên đại": [
    {
      world: {
        name: "Thập Niên 70",
        type: "Niên đại",
        scale: "Thôn quê / Đô thị",
        era: "Thập niên 70-80",
        rules: ["Tem phiếu", "Kinh tế bao cấp"],
        description: "Thời kỳ tem phiếu, công xã, gia đình trọng nam khinh nữ nặng nề.",
        locations: []
      },
      characters: [
        {
          id: "cp5",
          name: "Lý Lan",
          role: "Nữ chính",
          age: "23",
          appearance: "Gầy gò nhưng ánh mắt cương nghị, tóc thắt bím.",
          description: "Nữ cường nhân từ hiện đại xuyên về, biết võ, phản kháng khéo léo.",
          traits: ["Mạnh mẽ", "Khéo léo"],
          history: "Xuyên không từ hiện đại.",
        }
      ],
      system: "• 'Không gian chứa đồ' có giới hạn, chỉ có thể lấy ra các vật phẩm cơ bản.",
      mainPlot: "• Thoát khỏi gia đình chồng độc ác -> tự lập nghiệp -> làm giàu -> trả thù văn minh -> xây gia đình mới.",
      style: "• Đời thường + ấm áp + vả mặt gọn gàng. Tập trung vào nữ quyền.",
      difficulty: "Trung bình",
      suggestions: "• Nhân vật chính dùng gia vị hiện đại nấu một bữa cơm khiến cả nhà chồng tham lam phải kinh ngạc."
    }
  ],
  "Huyền huyễn": [
    {
      world: {
        name: "Đấu Khí Đại Lục",
        type: "Huyền huyễn",
        scale: "Đại lục",
        era: "Cổ đại",
        rules: ["Đấu khí thượng đẳng", "Dị hỏa thiên địa"],
        description: "Đại lục Đấu Khí, nơi sức mạnh được đo bằng màu sắc và cấp bậc hỏa diễm.",
        locations: []
      },
      characters: [
        {
          id: "cp6",
          name: "Tiêu Viêm",
          role: "Nhân vật chính",
          age: "18",
          appearance: "Thiếu niên tuấn tú, mang trên lưng thanh trọng kiếm màu đen.",
          description: "Thiên tài bị phế truất, mang theo sự sỉ nhục từ hôn ước bị hủy bỏ.",
          traits: ["Kiên trì", "Nhiệt huyết"],
          history: "Từng là thiên tài số 1 gia tộc.",
        }
      ],
      system: "• Giới Chỉ Lão Nhân: Linh hồn của một vị dược sư huyền thoại ẩn trong nhẫn.",
      mainPlot: "• Hành trình tìm kiếm các loại dị hỏa để tiến hóa công pháp.",
      style: "• Nhiệt huyết, sảng văn, tiết tấu nhanh.",
      difficulty: "Dễ",
      suggestions: "• Cảnh hủy hôn tại đại sảnh gia tộc."
    }
  ],
  "Đô thị": [
    {
      world: {
        name: "Hoa Đô",
        type: "Đô thị",
        scale: "Thành phố",
        era: "Hiện đại",
        rules: ["Gia tộc cổ võ ngầm", "Sát thủ ẩn mình"],
        description: "Thế giới hiện đại nhưng ẩn chứa các gia tộc cổ võ.",
        locations: []
      },
      characters: [
        {
          id: "cp7",
          name: "Diệp Thần",
          role: "Nhân vật chính",
          age: "25",
          appearance: "Mặc đồ xộc xệch nhưng đôi mắt sâu thẳm.",
          description: "Thần y hạ sơn, y thuật cải tử hoàn sinh.",
          traits: ["Lạnh lùng", "Vô địch"],
          history: "Sống trên núi 10 năm.",
        }
      ],
      system: "• Hệ Thống Thần Y: Cung cấp chẩn đoán chính xác.",
      mainPlot: "• Trở về thành phố bảo vệ các mỹ nhân.",
      style: "• Hào nhoáng, hài hước.",
      difficulty: "Dễ",
      suggestions: "• Cứu đại lão trên máy bay."
    }
  ],
  "Trinh thám / Đấu trí": [
    {
      world: {
        name: "London Sương Mù",
        type: "Trinh thám",
        scale: "Thành phố",
        era: "Cận đại",
        rules: ["Hội kín bí ẩn"],
        description: "Thành phố London sương mù, nơi các vụ án giết người liên hoàn đang gây hoang mang.",
        locations: []
      },
      characters: [
        {
          id: "cp8",
          name: "Arthur",
          role: "Thám tử",
          age: "40",
          appearance: "Gầy cao, mặc áo choàng dài, luôn cầm tẩu thuốc.",
          description: "Thám tử tư có khả năng quan sát chi tiết siêu phàm.",
          traits: ["Thông minh", "Quái gở"],
          history: "Cựu cảnh sát.",
        }
      ],
      system: "• Cung Điện Ký Ức: Khả năng tái hiện hiện trường.",
      mainPlot: "• Theo đuổi một tên tội phạm thiên tài.",
      style: "• Lạnh lùng, logic, u tối.",
      difficulty: "Khó",
      suggestions: "• Tìm thấy ký hiệu lạ."
    }
  ],
  "Ngôn tình đời thường": [
    {
      world: {
        name: "Thành Phố Trẻ",
        type: "Ngôn tình",
        scale: "Công sở",
        era: "Hiện đại",
        rules: ["Lãng mạn công sở"],
        description: "Môi trường công sở hiện đại, áp lực chạy KPI.",
        locations: []
      },
      characters: [
        {
          id: "cp9",
          name: "An Nhiên",
          role: "Nữ chính",
          age: "22",
          appearance: "Năng động, tóc ngắn cá tính, thời trang công sở trẻ trung.",
          description: "Cô nhân viên thiết kế năng động.",
          traits: ["Năng động", "Lạc quan"],
          history: "Sinh viên mới ra trường.",
        }
      ],
      system: "• Nhật Ký Tâm Ý: Một cuốn sổ thần kỳ có thể đọc được suy nghĩ.",
      mainPlot: "• Tình yêu với tổng tài lạnh lùng.",
      style: "• Lãng mạn, ngọt ngào.",
      difficulty: "Dễ",
      suggestions: "• Kẹt trong thang máy."
    }
  ],
  "Kinh dị / Tâm linh": [
    {
      world: {
        name: "Làng Cổ U Linh",
        type: "Kinh dị",
        scale: "Ngôi làng",
        era: "Cổ đại / Hiện đại",
        rules: ["Trăng máu", "Oán khí"],
        description: "Một ngôi làng cổ bị nguyền rủa, nơi phong tục lạ lùng tồn tại.",
        locations: []
      },
      characters: [
        {
          id: "cp10",
          name: "Nam",
          role: "Thầy cúng",
          age: "30",
          appearance: "Mặc đồ lam, đeo chuỗi hạt, ánh mắt u buồn.",
          description: "Sở hữu đôi mắt âm dương.",
          traits: ["Can đảm", "Nhạy cảm"],
          history: "Gia tộc thầy cúng đời thứ 10.",
        }
      ],
      system: "• La Bàn Trấn Quỷ: Chỉ hướng oán khí.",
      mainPlot: "• Giải mã thảm sát năm xưa.",
      style: "• Rùng rợn, ám ảnh.",
      difficulty: "Khó",
      suggestions: "• Tiếng cười dưới gầm giường."
    }
  ],
  "Hài châm biếm xã hội": [
    {
      world: {
        name: "Vương Quốc Ảo",
        type: "Hài hước",
        scale: "Quốc gia",
        era: "Tương lai gần",
        rules: ["Like là tiền tệ"],
        description: "Mọi thứ được định giá bằng lượt like.",
        locations: []
      },
      characters: [
        {
          id: "cp11",
          name: "Tèo",
          role: "Nhân vật chính",
          age: "21",
          appearance: "Quần đùi áo may ô, dép tổ ong, tóc tai bù xù.",
          description: "Lười biếng nhưng may mắn.",
          traits: ["May mắn", "Lười biếng"],
          history: "Thất nghiệp.",
        }
      ],
      system: "• Hệ Thống Cà Khịa: Càng khiến người khác tức giận càng có điểm.",
      mainPlot: "• Hành trình lên voi xuống chó.",
      style: "• Hài hước, trào phúng.",
      difficulty: "Trung bình",
      suggestions: "• Xúc phạm nhà vua."
    }
  ]
};
