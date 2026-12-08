
import { createSlice } from "@reduxjs/toolkit";



const initialState = {
  isOpen: false,
  messages: [
    {
      role: "assistant",
      content:
        "سلام! 👋 من دستیار هوشمند هگزوریکس هستم. چطور می‌تونم کمکت کنم؟"
        ,
    },
  ],
  history: [],
};

const aiAssistantSlice = createSlice({
  name: "aiAssistant",
  initialState,
  reducers: {
    openAssistant: (state) => {
      state.isOpen = true;
    },

    closeAssistant: (state) => {
      state.isOpen = false;
    },

    toggleAssistant: (state) => {
      state.isOpen = !state.isOpen;
    },

    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },

    setHistory: (state, action) => {
      state.history = action.payload;
    },

    resetConversation: (state) => {
      state.messages = initialState.messages;
      state.history = [];
    },

    openAssistantWithMessage: (state, action) => {
      state.messages.push({
        role: "assistant",
        content: action.payload,
      });

      state.isOpen = true;
    },
  },
});

export const {
  openAssistant,
  closeAssistant,
  toggleAssistant,
  addMessage,
  setHistory,
  resetConversation,
  openAssistantWithMessage,
} = aiAssistantSlice.actions;

export default aiAssistantSlice.reducer;
