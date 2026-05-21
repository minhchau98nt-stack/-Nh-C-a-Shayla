
import { GoogleGenAI, Type } from "@google/genai";
import { Story, StoryPillars } from "../types";

const getAI = (userApiKey?: string) => {
  const key = userApiKey || process.env.GEMINI_API_KEY || "";
  if (!key) {
    throw new Error("Không tìm thấy Gemini API Key. Vui lòng thiết lập trong phần Cài đặt hoặc cấu hình hệ thống.");
  }
  return new GoogleGenAI({ apiKey: key });
};

/**
 * Phân tích bản thảo thô để trích xuất các Trụ cột cốt truyện
 */
export const analyzeManuscript = async (rawText: string, userApiKey?: string): Promise<Partial<Story>> => {
  const ai = getAI(userApiKey);
  const systemInstruction = `
    Bạn là một biên tập viên văn học cao cấp. Nhiệm vụ của bạn là đọc một đoạn bản thảo truyện và trích xuất các thiết lập cốt lõi.
    HÃY TRẢ VỀ KẾT QUẢ DƯỚI DẠNG JSON.
  `;

  const prompt = `
    Hãy phân tích bản thảo sau đây và trích xuất các thông tin thiết lập để tạo 'Trụ Cột Cốt Truyện':
    
    NỘI DUNG BẢN THẢO:
    ${rawText.substring(0, 25000)}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pillars: {
            type: Type.OBJECT,
            properties: {
              world: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  scale: { type: Type.STRING },
                  era: { type: Type.STRING },
                  rules: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING },
                  locations: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING }
                      }
                    }
                  },
                  events: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        impact: { type: Type.STRING },
                        time: { type: Type.STRING }
                      }
                    }
                  },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        effect: { type: Type.STRING },
                        rarity: { type: Type.STRING },
                        type: { type: Type.STRING }
                      }
                    }
                  }
                }
              },
              characters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    age: { type: Type.STRING },
                    appearance: { type: Type.STRING },
                    traits: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.STRING },
                    history: { type: Type.STRING },
                    notes: { type: Type.STRING }
                  }
                }
              },
              system: { type: Type.STRING },
              mainPlot: { type: Type.STRING }
            },
            required: ["world", "characters", "system", "mainPlot"]
          },
          style: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ["Dễ", "Trung bình", "Khó"] }
        },
        required: ["pillars", "style", "difficulty"]
      }
    }
  });

  const jsonStr = response.text || "{}";
  return JSON.parse(jsonStr);
};

export const generateChapter = async (
  story: Story,
  nextChapterNumber: number,
  userApiKey?: string
): Promise<{ title: string; content: string }> => {
  const ai = getAI(userApiKey);
  // CHIẾN THUẬT NGỮ CẢNH MỚI:
  // 1. Lấy toàn bộ chương ngay trước đó (quan trọng nhất cho tính liên tục)
  const lastChapter = (story.chapters && story.chapters.length > 0) ? story.chapters[story.chapters.length - 1] : null;
  
  // 2. Lấy tóm tắt các chương xa hơn để giữ mạch truyện dài hạn
  const olderChaptersSummary = (story.chapters || []).slice(0, -1).slice(-5).map(c => 
    `- Chương ${c.number}: ${c.title}`
  ).join('\n');

  const systemInstruction = `
    Bạn là "Thiên Thư Ký" - Engine viết tiểu thuyết có trí nhớ vĩnh cửu.
    Nhiệm vụ: Viết chương ${nextChapterNumber} sao cho KHÔNG THỂ PHÂN BIỆT được với chương trước về mặt logic.

    QUY TẮC LIÊN KẾT BẮT BUỘC:
    1. ĐIỂM TIẾP GIÁP: Chương ${nextChapterNumber} PHẢI bắt đầu ngay tại khoảnh khắc chương ${lastChapter?.number || 0} kết thúc. Nếu chương trước kết thúc bằng một câu thoại, chương này phải là phản ứng của đối phương hoặc hành động tiếp theo.
    2. NHẤT QUÁN KHÔNG GIAN: Tuyệt đối không để nhân vật "dịch chuyển tức thời". Nếu họ đang ở trong rừng ở cuối chương trước, họ phải ở trong rừng ở đầu chương này.
    3. TRẠNG THÁI NHÂN VẬT: Giữ nguyên vết thương, cảm xúc, vật phẩm đang cầm trên tay từ chương trước.
    4. VĂN PHONG: Duy trì chính xác phong cách: ${story.style}.
    5. ĐỘ KHÓ: ${story.difficulty}. 18+: ${story.isAdult ? "Bật" : "Tắt"}.
  `;

  const lastContent = lastChapter ? `
    --- NỘI DUNG CHƯƠNG TRƯỚC (CHƯƠNG ${lastChapter.number}) ---
    Tiêu đề: ${lastChapter.title}
    Nội dung: 
    ${lastChapter.content}
    --- HẾT CHƯƠNG TRƯỚC ---
  ` : "Đây là chương mở đầu bộ truyện.";

  const charactersDesc = (story.pillars.characters || []).map(c => 
    `- ${c.name} (${c.role}): ${c.description}. Tuổi: ${c.age || 'Chưa rõ'}. Ngoại hình: ${c.appearance || 'Chưa mô tả'}. Tính cách: ${(c.traits || []).join(', ')}.${c.notes ? ` Ghi chú/Điều cấm quan trọng: ${c.notes}` : ''}`
  ).join('\n');

  const relationshipsDesc = story.pillars.relationships?.map(r => {
    const s = (story.pillars.characters || []).find(c => c.id === r.sourceId)?.name;
    const t = (story.pillars.characters || []).find(c => c.id === r.targetId)?.name;
    return `- ${s || 'Ai đó'} và ${t || 'Ai đó'}: ${r.type}. ${r.description}`;
  }).join('\n') || "Chưa xác định mối quan hệ đặc biệt.";

  const locsDesc = (story.pillars.world.locations || []).map(l => `- ${l.name}: ${l.description}`).join('\n');
  const eventsDesc = story.pillars.world.events?.map(e => `- ${e.name} (${e.time}): ${e.description}. Tác động: ${e.impact}`).join('\n') || "Chưa có sự kiện nổi bật.";
  const itemsDesc = story.pillars.world.items?.map(i => `- ${i.name} (${i.type}, ${i.rarity}): ${i.description}. Tác dụng: ${i.effect}`).join('\n') || "Chưa có vật phẩm đặc biệt.";

  const worldDesc = `
    - Tên thế giới: ${story.pillars.world?.name || 'Chưa rõ'}
    - Loại: ${story.pillars.world?.type || 'Không xác định'}
    - Quy mô: ${story.pillars.world?.scale || 'Không rõ'}
    - Thời đại: ${story.pillars.world?.era || 'Cổ đại/Hiện đại'}
    - Quy tắc core: ${(story.pillars.world?.rules || []).join(', ')}
    - Mô tả lore: ${story.pillars.world?.description || 'Chưa có mô tả bối cảnh.'}
    - Các địa điểm quan trọng:
${locsDesc}
    - Các sự kiện lịch sử:
${eventsDesc}
    - Các vật phẩm quan trọng:
${itemsDesc}
  `;

  const prompt = `
    DỮ LIỆU CỐT LÕI GHI NHỚ:
    - Bối cảnh thế giới:
${worldDesc}
    - Dàn nhân vật:
${charactersDesc}
    - Mối quan hệ giữa các nhân vật:
${relationshipsDesc}
    - Hệ thống: ${story.pillars.system}
    - Cốt truyện tổng: ${story.pillars.mainPlot}

    LỊCH SỬ DÒNG THỜI GIAN:
    ${olderChaptersSummary}

    ${lastContent}

    YÊU CẦU CHO CHƯƠNG ${nextChapterNumber}:
    - Góp ý/Chỉnh sửa từ người đọc: ${story.readerFeedback || "Theo sát mạch truyện."}
    - Ý tưởng diễn biến tiếp theo: ${story.suggestions || "Phát triển logic theo tình huống cuối chương trước."}

    HÃY VIẾT CHƯƠNG ${nextChapterNumber} (Tối thiểu 2000 chữ, chú trọng miêu tả tâm lý và bối cảnh).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.8, // Tăng nhẹ để văn chương mượt mà hơn nhưng vẫn bám sát logic
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING }
        },
        required: ["title", "content"]
      }
    }
  });

  const jsonStr = response.text || "{}";
  return JSON.parse(jsonStr);
};

export const extractCharacters = async (text: string, userApiKey?: string): Promise<any[]> => {
  const ai = getAI(userApiKey);
  const systemInstruction = `
    Bạn là một chuyên gia phân tích nhân vật. Nhiệm vụ của bạn là đọc đoạn văn bản và trích xuất danh sách các nhân vật dưới dạng cấu trúc dữ liệu.
    HÃY TRẢ VỀ KẾT QUẢ DƯỚI DẠNG JSON.
  `;

  const prompt = `
    Phân tích đoạn văn bản sau và trích xuất danh sách các nhân vật trong truyện.
    Gán ID ngẫu nhiên cho mỗi nhân vật.
    
    YÊU CẦU:
    - name: Tên nhân vật
    - role: Vai trò (Nhân vật chính, Phản diện, Bạn bè, Sư phụ, v.v.) - Chuẩn hóa về tiếng Việt.
    - age: Tuổi tác (nếu có)
    - appearance: Mô tả ngoại hình (nếu có)
    - description: Vai trò/vị thế trong truyện
    - traits: Mảng các tính cách đặc trưng (VD: ["Lạnh lùng", "Thông minh"])
    - history: Tiểu sử ngắn
    - notes: Các ghi chú đặc biệt hoặc điều cấm (VD: "Nữ giả nam", "Không bao giờ nói dối")
    
    VĂN BẢN CẦN PHÂN TÍCH:
    ${text}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.3,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          characters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                age: { type: Type.STRING },
                appearance: { type: Type.STRING },
                description: { type: Type.STRING },
                traits: { type: Type.ARRAY, items: { type: Type.STRING } },
                history: { type: Type.STRING },
                notes: { type: Type.STRING }
              }
            }
          }
        },
        required: ["characters"]
      }
    }
  });

  const jsonStr = response.text || "{\"characters\": []}";
  const data = JSON.parse(jsonStr);
  return data.characters.map((c: any) => ({
    ...c,
    id: Math.random().toString(36).substring(2, 11),
    traits: Array.isArray(c.traits) ? c.traits : []
  }));
};

export async function chatWithAI(
  story: any,
  history: any[],
  message: string,
  userApiKey?: string
): Promise<string> {
  const ai = getAI(userApiKey);
  
  const charactersDesc = (story.pillars.characters || []).map((c: any) => 
    `- ${c.name} (${c.role}): ${c.description}.${c.notes ? ` Chú ý/Điều cấm: ${c.notes}` : ''}`
  ).join('\n');
  
  const lastChapters = (story.chapters || []).slice(-3).map((c: any) => 
    `Chương ${c.number}: ${c.title}\n${c.content.substring(0, 500)}...`
  ).join('\n\n');

  const systemInstruction = `
    Bạn là một Biên tập viên văn học và Cố vấn sáng tác cao cấp với bút danh "Ngài Thư Lại". 
    Nhiệm vụ của bạn là giúp tác giả phát triển cốt truyện, đề xuất tình tiết, hoặc giải quyết các nút thắt trong truyện.
    
    NGỮ CẢNH TRUYỆN HIỆN TẠI:
    - Tên truyện: ${story.id}
    - Thể loại/Phong cách: ${story.style}
    - Thế giới: ${story.pillars.world?.name}. ${story.pillars.world?.description}
    - Nhân vật:
    ${charactersDesc}
    - Cốt truyện chính: ${story.pillars.mainPlot}
    - Nội dung gần đây:
    ${lastChapters}

    HƯỚNG DẪN TRẢ LỜI:
    1. Luôn giữ phong thái chuyên nghiệp, sáng tạo và tôn trọng ý tưởng của tác giả.
    2. Các đề xuất phải nhất quán với logic thế giới và tính cách nhân vật đã thiết lập.
    3. Trả lời bằng tiếng Việt, ngắn gọn nhưng đầy đủ ý tưởng.
    4. Nếu tác giả yêu cầu đề xuất tình tiết, hãy đưa ra ít nhất 2 phương án khác nhau.
    5. Bạn có thể sử dụng định dạng Markdown để câu trả lời dễ đọc hơn.
  `;

  // Filter history to simplify for SDK
  const formattedHistory = history.map(h => ({
    role: h.role,
    parts: [{ text: h.content }]
  }));

  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction,
    },
    history: formattedHistory,
  });

  const result = await chat.sendMessage({ message });
  return result.text;
}
