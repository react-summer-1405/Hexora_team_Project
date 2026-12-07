
const AI_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const AI_MODEL = "openrouter/free";


import knowledgeBase from "../../../app/data/knowledge.md?raw";

const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;


const tools = [
  {
    type: "function",
    function: {
      name: "navigate",
      description: `
        Navigate to any available page on the Hexorix website.

        Available pages:
        home, courses, courseDetail, blogs, blogDetail, contact,
        login, verification, forgetPassword, resetPassword,
        register, registerVerification, registerInfo,
        dashboard, myCourses, myReserve, payments,
        favoriteCourses, favoriteBlogs, profile, schedule.

        For courseDetail and blogDetail, an id is required.
        If the user does not specify an ID, ask them which item they want.
      `,
      parameters: {
        type: "object",
        properties: {
          page: {
            type: "string",
            enum: [
              "home",
              "courses",
              "courseDetail",
              "blogs",
              "blogDetail",
              "contact",
              "login",
              "verification",
              "forgetPassword",
              "resetPassword",
              "register",
              "registerVerification",
              "registerInfo",
              "dashboard",
              "myCourses",
              "myReserve",
              "payments",
              "favoriteCourses",
              "favoriteBlogs",
              "profile",
              "schedule",
            ],
            description: "Destination page",
          },
          id: {
            type: "string",
            description: "Course ID or blog ID. Required for detail pages.",
          },
        },
        required: ["page"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "searchCourses",
      description: `
      Search for courses available at the academy.
      Use this tool when the user asks to find courses by title,
      topic, technology, or keyword.
    `,
      parameters: {
        type: "object",
        properties: {
          searchTerm: {
            type: "string",
            description: "Course title, topic, or technology to search for.",
          },
        },
        required: ["searchTerm"],
        additionalProperties: false,
      },
    },
  },
{
  type: "function",
  function: {
    name: "searchBlogs",
    description: `
      Search blog articles on the Hexorix website by their title.

      IMPORTANT RULES:
      - Use this tool whenever the user asks to find, search for,
        or show blogs or articles about a topic.
      - Extract the exact topic or title from the user's message.
      - Preserve the original language and spelling of the search term.
      - If the user writes in Persian, send the searchTerm in Persian.
      - NEVER translate, transliterate, or convert Persian words
        into English.
      - Do not invent or shorten search terms unnecessarily.
      - This tool searches blog titles, not course titles.
      - Return the search results to the user.
    `,
    parameters: {
      type: "object",
      properties: {
        searchTerm: {
          type: "string",
          description: "Exact blog title or topic in the user's original language.",
        },
      },
      required: ["searchTerm"],
      additionalProperties: false,
    },
  },
},
];

const requestAI = async (messages) => {

  console.log("TOOLS:", tools);
  console.log("MESSAGES:", messages);

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://hexorix.net",
      "X-Title": "Hexorix AI Assistant",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages,
      tools,
      tool_choice: "auto",
      parallel_tool_calls: false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      error?.error?.message || "AI request failed"
    );
  }


  const data = await response.json();

  console.log("MODEL USED:", data.model);
  console.log("AI RESPONSE:", data.choices[0].message);
  console.log("AI TOOL CALLS:", data.choices[0].message.tool_calls);
  console.log("AI FINISH REASON:", data.choices[0].finish_reason);

  return data.choices[0].message;
};

export const sendAIMessage = async (
  message,
  history = [],
  executeTool
) => {


  const messages = [
    {
      role: "system",
      content: knowledgeBase,
    },
    ...history,
    { role: "user", content: message },
  ];

  for (let i = 0; i < 3; i++) {
    const aiResponse = await requestAI(messages);

    console.log("CURRENT TOOL CALLS:", aiResponse.tool_calls);

    messages.push(aiResponse);

    if (!aiResponse.tool_calls?.length) {
      console.log("TOOL EXECUTION STARTED");

      return {
        content: aiResponse.content || "",
        history: messages.slice(1),
      };
    }

    for (const toolCall of aiResponse.tool_calls) {
      const { name, arguments: args } = toolCall.function;

      console.log("TOOL CALLED:", name);
      console.log("TOOL ARGUMENTS:", args);

      let result;

      try {
        if (!executeTool) {
          throw new Error("Tool executor is not available");
        }

         
        const parsedArgs =
          typeof args === "string" ? JSON.parse(args) : args;

        result = await executeTool(name, parsedArgs);

        console.log("TOOL RESULT:", result);
      } catch (error) {
        console.error(`TOOL ERROR (${name}):`, error);

        result = {
          success: false,
          message: error.message,
        };
      }

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });
    }
  }

  return {
    content: "عملیات انجام شد. اگر صفحه موردنظرت باز نشده، دوباره درخواستت رو مطرح کن.",
    history: messages.slice(1),
  };
};
