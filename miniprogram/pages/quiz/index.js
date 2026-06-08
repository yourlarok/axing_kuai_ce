const { DIMENSIONS, fetchQuizQuestions, saveTestRecord } = require("../../utils/dbService");
const { calculateScores, matchResult } = require("../../utils/testEngine");

Page({
  data: {
    questions: [],
    dimensions: DIMENSIONS,
    total: 12,
    currentIndex: 0,
    answers: [],
    question: {},
    percent: 0,
    animating: false,
    scores: {},
  },

  onLoad() {
    wx.showLoading({ title: "题库加载中" });
    fetchQuizQuestions(12)
      .then((questions) => {
        this.setData(
          {
            questions,
            total: questions.length,
            question: questions[0],
          },
          () => {
            wx.hideLoading();
            this.syncProgress();
          }
        );
      })
      .catch(() => {
        wx.hideLoading();
        wx.showToast({
          title: "题库加载失败，请重试",
          icon: "none",
        });
      });
  },

  syncProgress() {
    const currentIndex = this.data.currentIndex;
    const percent = Math.round((currentIndex / this.data.total) * 100);
    this.setData({
      question: this.data.questions[currentIndex],
      percent,
    });
  },

  chooseOption(e) {
    const optionId = e.currentTarget.dataset.id;
    const currentQuestion = this.data.questions[this.data.currentIndex];
    if (!currentQuestion) return;
    const answers = this.data.answers.concat({
      questionIndex: this.data.currentIndex,
      questionId: currentQuestion.id,
      optionId,
    });
    const currentIndex = this.data.currentIndex + 1;
    const scores = calculateScores(answers, this.data.questions);

    if (currentIndex >= this.data.total) {
      const userGender = wx.getStorageSync("userGender") || "any";
      const matched = matchResult(scores, { userGender: userGender });
      const record = {
        answers,
        scores,
        resultId: matched.result.id,
        questionIds: this.data.questions.map(function (item) {
          return item.id;
        }),
        questionVersion: "v1",
        resultVersion: matched.result.version || "v1",
        totalQuestions: this.data.total,
      };

      this.setData({ scores, answers });
      wx.setStorageSync("measuredResult", record);
      saveTestRecord(record).then(function (saveRes) {
        wx.setStorageSync("lastRecordSaveResult", saveRes);
      });
      wx.navigateTo({
        url: "/pages/loading/index",
      });
      return;
    }

    this.setData({
      animating: true,
      answers,
      scores,
    });

    setTimeout(() => {
      this.setData(
        {
          currentIndex,
          animating: false,
        },
        () => {
          this.syncProgress();
        }
      );
    }, 180);
  },
});
