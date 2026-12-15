(() => {
  'use strict';

  const MOODS = [
    {
      key: 'default',
      label: '日常',
      emoji: '🐕',
      status: '乖乖看著你',
      lines: [
        '摩卡正端端正正坐好，靜靜看著你喔。',
        '今天過得好嗎？我在旁邊陪你～',
        '耳朵立起來了！你剛剛是不是在叫我？',
        '只要你在附近，我就很安心。',
        '汪～忙完記得來摸摸我喔！'
      ]
    },
    {
      key: 'happy',
      label: '開心',
      emoji: '😊',
      status: '笑得像小太陽',
      lines: [
        '嘿嘿！看到你我就忍不住笑出來了～',
        '今天天氣好好，跟你在一起最開心了！',
        '尾巴搖不停！你今天也是最棒的主人！',
        '汪汪！我的柴犬招牌微笑送給你～',
        '有你在身邊的每一天都是好日子！'
      ]
    },
    {
      key: 'clingy',
      label: '撒嬌',
      emoji: '🥺',
      status: '黏在你腳邊',
      lines: [
        '蹭蹭～不要看電腦了，看看我嘛！',
        '靠在你腳邊最舒服了，再摸我一下下好不好？',
        '鼻子湊過來聞聞你～你身上有家的味道。',
        '今天想要很多很多的抱抱跟摸下巴！',
        '哼哼，你不摸我我就一直盯著你看喔～'
      ]
    },
    {
      key: 'snack',
      label: '討零食',
      emoji: '🍖',
      status: '雙眼鎖定零食櫃',
      lines: [
        '我聽到包裝袋的聲音了！是肉乾嗎！？',
        '我已經坐好也握手了，零食可以給我了嗎？',
        '口水快滴下來了啦～拜託給我一口嘛！',
        '只要有小零食，我什麼才藝都願意表演！',
        '眼神發射中⋯⋯你忍心不給我一塊小餅乾嗎？'
      ]
    },
    {
      key: 'sleepy',
      label: '睡覺',
      emoji: '💤',
      status: '準備捲成柴犬麵包',
      lines: [
        '呼⋯⋯眼皮好重，要先瞇一下下喔⋯⋯',
        '找個舒服的角落捲成一顆烤吐司～晚安。',
        '今天玩得好滿足，夢裡一定也有你跟肉乾。',
        '打個大哈欠～你也別太晚睡喔，陪我一起休息吧。',
        'ZzZ⋯⋯睡著的時候還是有偷聽你的聲音喔。'
      ]
    },
    {
      key: 'excited',
      label: '興奮',
      emoji: '⚡',
      status: '電力 100% 滿格',
      lines: [
        '出發出發！牽繩拿起來了嗎！？我們走！',
        '耶！！最喜歡出去跑跑玩耍了！汪汪！',
        '全身充滿電！快丟球給我撿，我超快的！',
        '耳朵飛起來了～今天要去公園探險嗎？',
        '好興奮好興奮！原地轉三圈表示我的開心！'
      ]
    },
    {
      key: 'sad',
      label: '委屈',
      emoji: '🥹',
      status: '垂耳求安慰中',
      lines: [
        '嗚⋯⋯你剛剛是不是太久沒理我了⋯⋯',
        '人家只是想多陪你一下嘛，不要生氣好不好？',
        '耳朵垂下來了⋯⋯摸摸我我就馬上好起來。',
        '有點想你耶，下次早點回來陪我玩喔。',
        '給個抱抱或一塊小肉乾，我就可以原諒你啦～'
      ]
    }
  ];

  const FALLBACK_MANIFEST = {
    "default": [
      {
        "file": "assets/media/default_1.jpg",
        "name": "default_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_1.mp4",
        "name": "default_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_2.jpg",
        "name": "default_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_2.mp4",
        "name": "default_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_3.jpg",
        "name": "default_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_3.mp4",
        "name": "default_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_4.jpg",
        "name": "default_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_4.mp4",
        "name": "default_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_5.jpg",
        "name": "default_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_5.mp4",
        "name": "default_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_6.jpg",
        "name": "default_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_6.mp4",
        "name": "default_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_7.jpg",
        "name": "default_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_7.mp4",
        "name": "default_7.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_8.jpg",
        "name": "default_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_8.mp4",
        "name": "default_8.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/default_9.jpg",
        "name": "default_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_10.jpg",
        "name": "default_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_11.jpg",
        "name": "default_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_12.jpg",
        "name": "default_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_13.jpg",
        "name": "default_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_14.jpg",
        "name": "default_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_15.jpg",
        "name": "default_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_16.jpg",
        "name": "default_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_17.jpg",
        "name": "default_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_18.jpg",
        "name": "default_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_19.jpg",
        "name": "default_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_20.jpg",
        "name": "default_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_21.jpg",
        "name": "default_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_22.jpg",
        "name": "default_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_23.jpg",
        "name": "default_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_24.jpg",
        "name": "default_24.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_25.jpg",
        "name": "default_25.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_26.jpg",
        "name": "default_26.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_27.jpg",
        "name": "default_27.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_28.jpg",
        "name": "default_28.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_29.jpg",
        "name": "default_29.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_30.jpg",
        "name": "default_30.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_31.jpg",
        "name": "default_31.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_32.jpg",
        "name": "default_32.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_33.jpg",
        "name": "default_33.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_34.jpg",
        "name": "default_34.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_35.jpg",
        "name": "default_35.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/default_36.jpg",
        "name": "default_36.jpg",
        "type": "image"
      }
    ],
    "happy": [
      {
        "file": "assets/media/happy_1.jpg",
        "name": "happy_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_1.mp4",
        "name": "happy_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_2.jpg",
        "name": "happy_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_2.mp4",
        "name": "happy_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_3.jpg",
        "name": "happy_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_3.mp4",
        "name": "happy_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_4.jpg",
        "name": "happy_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_4.mp4",
        "name": "happy_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_5.jpg",
        "name": "happy_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_5.mp4",
        "name": "happy_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_6.jpg",
        "name": "happy_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_6.mp4",
        "name": "happy_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/happy_7.jpg",
        "name": "happy_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_8.jpg",
        "name": "happy_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_9.jpg",
        "name": "happy_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_10.jpg",
        "name": "happy_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_11.jpg",
        "name": "happy_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_12.jpg",
        "name": "happy_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_13.jpg",
        "name": "happy_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_14.jpg",
        "name": "happy_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_15.jpg",
        "name": "happy_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_16.jpg",
        "name": "happy_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_17.jpg",
        "name": "happy_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_18.jpg",
        "name": "happy_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_19.jpg",
        "name": "happy_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_20.jpg",
        "name": "happy_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_21.jpg",
        "name": "happy_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_22.jpg",
        "name": "happy_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_23.jpg",
        "name": "happy_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_24.jpg",
        "name": "happy_24.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_25.jpg",
        "name": "happy_25.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_26.jpg",
        "name": "happy_26.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_27.jpg",
        "name": "happy_27.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/happy_28.jpg",
        "name": "happy_28.jpg",
        "type": "image"
      }
    ],
    "clingy": [
      {
        "file": "assets/media/clingy_1.jpg",
        "name": "clingy_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_1.mp4",
        "name": "clingy_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_2.jpg",
        "name": "clingy_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_2.mp4",
        "name": "clingy_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_3.jpg",
        "name": "clingy_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_3.mp4",
        "name": "clingy_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_4.jpg",
        "name": "clingy_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_4.mp4",
        "name": "clingy_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_5.jpg",
        "name": "clingy_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_5.mp4",
        "name": "clingy_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_6.jpg",
        "name": "clingy_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_6.mp4",
        "name": "clingy_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/clingy_7.jpg",
        "name": "clingy_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_8.jpg",
        "name": "clingy_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_9.jpg",
        "name": "clingy_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_10.jpg",
        "name": "clingy_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_11.jpg",
        "name": "clingy_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_12.jpg",
        "name": "clingy_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_13.jpg",
        "name": "clingy_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_14.jpg",
        "name": "clingy_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_15.jpg",
        "name": "clingy_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_16.jpg",
        "name": "clingy_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_17.jpg",
        "name": "clingy_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_18.jpg",
        "name": "clingy_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_19.jpg",
        "name": "clingy_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_20.jpg",
        "name": "clingy_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_21.jpg",
        "name": "clingy_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_22.jpg",
        "name": "clingy_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_23.jpg",
        "name": "clingy_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/clingy_24.jpg",
        "name": "clingy_24.jpg",
        "type": "image"
      }
    ],
    "snack": [
      {
        "file": "assets/media/snack_1.jpg",
        "name": "snack_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_1.mp4",
        "name": "snack_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_2.jpg",
        "name": "snack_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_2.mp4",
        "name": "snack_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_3.jpg",
        "name": "snack_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_3.mp4",
        "name": "snack_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_4.jpg",
        "name": "snack_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_4.mp4",
        "name": "snack_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_5.jpg",
        "name": "snack_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_5.mp4",
        "name": "snack_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_6.jpg",
        "name": "snack_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_6.mp4",
        "name": "snack_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_7.jpg",
        "name": "snack_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_7.mp4",
        "name": "snack_7.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_8.jpg",
        "name": "snack_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_8.mp4",
        "name": "snack_8.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/snack_9.jpg",
        "name": "snack_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_10.jpg",
        "name": "snack_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_11.jpg",
        "name": "snack_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_12.jpg",
        "name": "snack_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_13.jpg",
        "name": "snack_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_14.jpg",
        "name": "snack_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_15.jpg",
        "name": "snack_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_16.jpg",
        "name": "snack_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_17.jpg",
        "name": "snack_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_18.jpg",
        "name": "snack_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_19.jpg",
        "name": "snack_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_20.jpg",
        "name": "snack_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/snack_21.jpg",
        "name": "snack_21.jpg",
        "type": "image"
      }
    ],
    "sleepy": [
      {
        "file": "assets/media/sleepy_1.jpg",
        "name": "sleepy_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_1.mp4",
        "name": "sleepy_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_2.jpg",
        "name": "sleepy_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_2.mp4",
        "name": "sleepy_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_3.jpg",
        "name": "sleepy_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_3.mp4",
        "name": "sleepy_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_4.jpg",
        "name": "sleepy_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_4.mp4",
        "name": "sleepy_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_5.jpg",
        "name": "sleepy_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_5.mp4",
        "name": "sleepy_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_6.jpg",
        "name": "sleepy_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_6.mp4",
        "name": "sleepy_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_7.jpg",
        "name": "sleepy_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_7.mp4",
        "name": "sleepy_7.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_8.jpg",
        "name": "sleepy_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_8.mp4",
        "name": "sleepy_8.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_9.jpg",
        "name": "sleepy_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_9.mp4",
        "name": "sleepy_9.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sleepy_10.jpg",
        "name": "sleepy_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_11.jpg",
        "name": "sleepy_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_12.jpg",
        "name": "sleepy_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_13.jpg",
        "name": "sleepy_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_14.jpg",
        "name": "sleepy_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_15.jpg",
        "name": "sleepy_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_16.jpg",
        "name": "sleepy_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_17.jpg",
        "name": "sleepy_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_18.jpg",
        "name": "sleepy_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_19.jpg",
        "name": "sleepy_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_20.jpg",
        "name": "sleepy_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_21.jpg",
        "name": "sleepy_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_22.jpg",
        "name": "sleepy_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_23.jpg",
        "name": "sleepy_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_24.jpg",
        "name": "sleepy_24.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_25.jpg",
        "name": "sleepy_25.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_26.jpg",
        "name": "sleepy_26.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_27.jpg",
        "name": "sleepy_27.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_28.jpg",
        "name": "sleepy_28.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_29.jpg",
        "name": "sleepy_29.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_30.jpg",
        "name": "sleepy_30.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_31.jpg",
        "name": "sleepy_31.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_32.jpg",
        "name": "sleepy_32.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_33.jpg",
        "name": "sleepy_33.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_34.jpg",
        "name": "sleepy_34.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_35.jpg",
        "name": "sleepy_35.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sleepy_36.jpg",
        "name": "sleepy_36.jpg",
        "type": "image"
      }
    ],
    "excited": [
      {
        "file": "assets/media/excited_1.jpg",
        "name": "excited_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_1.mp4",
        "name": "excited_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_2.jpg",
        "name": "excited_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_2.mp4",
        "name": "excited_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_3.jpg",
        "name": "excited_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_3.mp4",
        "name": "excited_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_4.jpg",
        "name": "excited_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_4.mp4",
        "name": "excited_4.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_5.jpg",
        "name": "excited_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_5.mp4",
        "name": "excited_5.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_6.jpg",
        "name": "excited_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_6.mp4",
        "name": "excited_6.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_7.jpg",
        "name": "excited_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_7.mp4",
        "name": "excited_7.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_8.jpg",
        "name": "excited_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_8.mp4",
        "name": "excited_8.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_9.jpg",
        "name": "excited_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_9.mp4",
        "name": "excited_9.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_10.jpg",
        "name": "excited_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_10.mp4",
        "name": "excited_10.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/excited_11.jpg",
        "name": "excited_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_12.jpg",
        "name": "excited_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_13.jpg",
        "name": "excited_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_14.jpg",
        "name": "excited_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_15.jpg",
        "name": "excited_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_16.jpg",
        "name": "excited_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_17.jpg",
        "name": "excited_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_18.jpg",
        "name": "excited_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_19.jpg",
        "name": "excited_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_20.jpg",
        "name": "excited_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_21.jpg",
        "name": "excited_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_22.jpg",
        "name": "excited_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_23.jpg",
        "name": "excited_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_24.jpg",
        "name": "excited_24.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_25.jpg",
        "name": "excited_25.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_26.jpg",
        "name": "excited_26.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_27.jpg",
        "name": "excited_27.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_28.jpg",
        "name": "excited_28.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_29.jpg",
        "name": "excited_29.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/excited_30.jpg",
        "name": "excited_30.jpg",
        "type": "image"
      }
    ],
    "sad": [
      {
        "file": "assets/media/sad_1.jpg",
        "name": "sad_1.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_1.mp4",
        "name": "sad_1.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sad_2.jpg",
        "name": "sad_2.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_2.mp4",
        "name": "sad_2.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sad_3.jpg",
        "name": "sad_3.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_3.mp4",
        "name": "sad_3.mp4",
        "type": "video"
      },
      {
        "file": "assets/media/sad_4.jpg",
        "name": "sad_4.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_5.jpg",
        "name": "sad_5.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_6.jpg",
        "name": "sad_6.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_7.jpg",
        "name": "sad_7.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_8.jpg",
        "name": "sad_8.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_9.jpg",
        "name": "sad_9.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_10.jpg",
        "name": "sad_10.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_11.jpg",
        "name": "sad_11.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_12.jpg",
        "name": "sad_12.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_13.jpg",
        "name": "sad_13.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_14.jpg",
        "name": "sad_14.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_15.jpg",
        "name": "sad_15.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_16.jpg",
        "name": "sad_16.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_17.jpg",
        "name": "sad_17.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_18.jpg",
        "name": "sad_18.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_19.jpg",
        "name": "sad_19.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_20.jpg",
        "name": "sad_20.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_21.jpg",
        "name": "sad_21.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_22.jpg",
        "name": "sad_22.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_23.jpg",
        "name": "sad_23.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_24.jpg",
        "name": "sad_24.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_25.jpg",
        "name": "sad_25.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_26.jpg",
        "name": "sad_26.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_27.jpg",
        "name": "sad_27.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_28.jpg",
        "name": "sad_28.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_29.jpg",
        "name": "sad_29.jpg",
        "type": "image"
      },
      {
        "file": "assets/media/sad_30.jpg",
        "name": "sad_30.jpg",
        "type": "image"
      }
    ]
  };

  const STORAGE_KEY = 'mocha_shiba_state_v1';
  const moodMap = Object.fromEntries(MOODS.map((m) => [m.key, m]));

  let manifest = FALLBACK_MANIFEST;
  let allItems = [];

  const state = {
    view: 'companion',
    mood: 'happy',
    mediaIndex: 0,
    muted: true,
    affection: 12,
    treats: 3,
    favorites: new Set(['happy_1.jpg', 'default_1.jpg']),
    galleryMood: 'all',
    galleryType: 'all',
    chatHistory: [],
    lightboxList: [],
    lightboxIndex: 0,
    frameOpen: false,
    framePaused: false,
    frameFavoritesOnly: false,
    frameTimer: null,
    frameClockTimer: null,
    frameIndex: 0
  };

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const el = {
    navBtns: document.querySelectorAll('.nav-btn[data-view]'),
    companionView: $('companion-view'),
    galleryView: $('gallery-view'),
    statAffection: $('stat-affection'),
    statTreats: $('stat-treats'),
    stage: $('mocha-stage'),
    stageImage: $('stage-image'),
    stageVideo: $('stage-video'),
    stageMoodTag: $('stage-mood-tag'),
    stageKindBadge: $('stage-kind-badge'),
    stageCounter: $('stage-counter'),
    btnToggleMute: $('btn-toggle-mute'),
    btnStageFav: $('btn-stage-fav'),
    btnStageExpand: $('btn-stage-expand'),
    btnPrevMedia: $('btn-prev-media'),
    btnNextMedia: $('btn-next-media'),
    btnShuffleMedia: $('btn-shuffle-media'),
    particleLayer: $('particle-layer'),
    mochaSpeech: $('mocha-speech'),
    moodSummary: $('mood-media-summary'),
    moodSelector: $('mood-selector'),
    careStatus: $('care-status'),
    careBtns: document.querySelectorAll('.care-btn[data-action]'),
    chatLog: $('chat-log'),
    chatForm: $('chat-form'),
    chatInput: $('chat-input'),
    btnClearChat: $('btn-clear-chat'),
    quickPrompts: document.querySelectorAll('.prompt-chip'),
    galleryCountLabel: $('gallery-count-label'),
    galleryFilters: $('gallery-filters'),
    galleryTypeBtns: document.querySelectorAll('.type-btn[data-media-type]'),
    galleryGrid: $('gallery-grid'),
    galleryEmpty: $('gallery-empty'),
    lightbox: $('lightbox'),
    lightboxBackdrop: $('lightbox-backdrop'),
    lightboxMood: $('lightbox-mood'),
    lightboxIndex: $('lightbox-index'),
    lightboxImg: $('lightbox-img'),
    lightboxVideo: $('lightbox-video'),
    lightboxCaption: $('lightbox-caption'),
    btnLightboxFav: $('btn-lightbox-fav'),
    btnLightboxClose: $('btn-lightbox-close'),
    btnLightboxPrev: $('btn-lightbox-prev'),
    btnLightboxNext: $('btn-lightbox-next'),
    btnOpenFrame: $('btn-open-frame'),
    frameOverlay: $('frame-overlay'),
    frameImg: $('frame-img'),
    frameVideo: $('frame-video'),
    frameClock: $('frame-clock'),
    frameMoodTag: $('frame-mood-tag'),
    frameCaptionText: $('frame-caption-text'),
    btnFrameSource: $('btn-frame-source'),
    btnFramePause: $('btn-frame-pause'),
    btnFrameNext: $('btn-frame-next'),
    btnFrameClose: $('btn-frame-close')
  };

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.affection === 'number') state.affection = saved.affection;
      if (typeof saved.treats === 'number') state.treats = saved.treats;
      if (saved.mood && moodMap[saved.mood]) state.mood = saved.mood;
      if (Array.isArray(saved.favorites)) state.favorites = new Set(saved.favorites);
    } catch (_) {
      // Ignore storage failures in private browsing modes
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          affection: state.affection,
          treats: state.treats,
          mood: state.mood,
          favorites: Array.from(state.favorites)
        })
      );
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function buildAllItems() {
    allItems = [];
    for (const m of MOODS) {
      const list = manifest[m.key] || [];
      list.forEach((item, idx) => {
        allItems.push({
          ...item,
          mood: m.key,
          moodLabel: m.label,
          moodEmoji: m.emoji,
          orderInMood: idx + 1
        });
      });
    }
    const imgCount = allItems.filter((i) => i.type === 'image').length;
    const vidCount = allItems.filter((i) => i.type === 'video').length;
    el.moodSummary.textContent = `共 ${allItems.length} 個精選片段`;
    el.galleryCountLabel.textContent = `收錄 ${imgCount} 張照片與 ${vidCount} 段影片`;
  }

  function renderStats() {
    el.statAffection.textContent = String(state.affection);
    el.statTreats.textContent = String(state.treats);
  }

  function renderMoodSelector() {
    el.moodSelector.innerHTML = '';
    for (const m of MOODS) {
      const count = (manifest[m.key] || []).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mood-btn' + (state.mood === m.key ? ' is-active' : '');
      btn.dataset.mood = m.key;
      btn.innerHTML = `
        <span class="mood-btn-left">
          <span aria-hidden="true">${m.emoji}</span>
          <span>${m.label}</span>
        </span>
        <span class="mood-btn-count">${count}</span>
      `;
      btn.addEventListener('click', () => {
        setMood(m.key, { randomMedia: false });
      });
      el.moodSelector.appendChild(btn);
    }
  }

  function getCurrentMoodItems() {
    return manifest[state.mood] || [];
  }

  function renderStage() {
    const items = getCurrentMoodItems();
    if (!items.length) return;
    state.mediaIndex = ((state.mediaIndex % items.length) + items.length) % items.length;
    const item = items[state.mediaIndex];
    const moodInfo = moodMap[state.mood];

    el.stageMoodTag.textContent = `${moodInfo.emoji} ${moodInfo.label}`;
    el.careStatus.textContent = moodInfo.status;
    el.stageCounter.textContent = `${state.mediaIndex + 1} / ${items.length}`;
    el.stageKindBadge.textContent = item.type === 'video' ? '影片' : '照片';

    const isFav = state.favorites.has(item.name);
    el.btnStageFav.textContent = isFav ? '♥' : '♡';
    el.btnStageFav.classList.toggle('is-fav', isFav);

    if (item.type === 'video') {
      el.stageImage.classList.add('is-hidden');
      el.stageVideo.classList.remove('is-hidden');
      el.btnToggleMute.hidden = false;
      el.btnToggleMute.textContent = state.muted ? '🔇' : '🔊';
      if (el.stageVideo.getAttribute('src') !== item.file) {
        el.stageVideo.src = item.file;
      }
      el.stageVideo.muted = state.muted;
      el.stageVideo.play().catch(() => {});
    } else {
      el.stageVideo.pause();
      el.stageVideo.classList.add('is-hidden');
      el.btnToggleMute.hidden = true;
      el.stageImage.classList.remove('is-hidden');
      el.stageImage.src = item.file;
      el.stageImage.alt = `柴犬摩卡 — ${moodInfo.label} (${state.mediaIndex + 1})`;
    }

    // Update active state on mood buttons
    el.moodSelector.querySelectorAll('.mood-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mood === state.mood);
    });
  }

  function setSpeech(text) {
    el.mochaSpeech.textContent = text;
  }

  function setMood(moodKey, options = {}) {
    if (!moodMap[moodKey]) return;
    const list = manifest[moodKey] || [];
    state.mood = moodKey;
    if (options.randomMedia && list.length > 0) {
      let nextIdx = Math.floor(Math.random() * list.length);
      if (options.preferVideo) {
        const videos = list.map((it, idx) => (it.type === 'video' ? idx : -1)).filter((i) => i >= 0);
        if (videos.length && Math.random() < 0.55) {
          nextIdx = pickRandom(videos);
        }
      }
      state.mediaIndex = nextIdx;
    } else {
      state.mediaIndex = 0;
    }
    renderStage();
    setSpeech(options.speech || pickRandom(moodMap[moodKey].lines));
    saveState();
  }

  function spawnParticles(emojis, originX, originY) {
    const rect = el.stage.getBoundingClientRect();
    const baseX = typeof originX === 'number' ? originX - rect.left : rect.width * 0.5;
    const baseY = typeof originY === 'number' ? originY - rect.top : rect.height * 0.48;

    for (let i = 0; i < 4; i++) {
      const span = document.createElement('span');
      span.className = 'float-particle';
      span.textContent = pickRandom(emojis);
      const jitterX = (Math.random() - 0.5) * 68;
      const jitterY = (Math.random() - 0.5) * 28;
      span.style.left = `${Math.max(24, Math.min(rect.width - 24, baseX + jitterX))}px`;
      span.style.top = `${Math.max(40, Math.min(rect.height - 60, baseY + jitterY))}px`;
      span.style.animationDelay = `${i * 70}ms`;
      el.particleLayer.appendChild(span);
      setTimeout(() => span.remove(), 1100);
    }
  }

  function pulseStage() {
    el.stage.classList.remove('is-booped');
    void el.stage.offsetWidth;
    el.stage.classList.add('is-booped');
    setTimeout(() => el.stage.classList.remove('is-booped'), 260);
  }

  function handleCareAction(action) {
    pulseStage();
    if (action === 'pet') {
      state.affection += 1;
      const nextMood = Math.random() < 0.6 ? 'clingy' : 'happy';
      const reply = pickRandom([
        '呼嚕呼嚕～摸頭跟抓下巴最舒服了，不要停喔！',
        '蹭蹭你的手心～摩卡最喜歡被你摸摸了！',
        '眼睛瞇起來了～再多摸兩下好不好？'
      ]);
      setMood(nextMood, { randomMedia: true, speech: reply });
      spawnParticles(['♥', '🐾', '✨']);
      appendChat('mocha', reply);
    } else if (action === 'snack') {
      state.affection += 2;
      state.treats += 1;
      const nextMood = Math.random() < 0.7 ? 'snack' : 'excited';
      const reply = pickRandom([
        '啊姆啊姆！好好吃的肉乾喔～摩卡還想再吃一小塊！',
        '耳朵瞬間豎起來！謝謝主人的愛心零食～超幸福！',
        '咬咬咬～這塊雞肉乾一百分！摩卡尾巴搖成電風扇了！'
      ]);
      setMood(nextMood, { randomMedia: true, preferVideo: true, speech: reply });
      spawnParticles(['🦴', '🍖', '✨', '♥']);
      appendChat('mocha', reply);
    } else if (action === 'walk') {
      state.affection += 2;
      const nextMood = Math.random() < 0.7 ? 'excited' : 'happy';
      const reply = pickRandom([
        '真的要去散步了嗎！？我已經衝到門口等牽繩了！汪！',
        '太棒了！我要去公園聞草地、吹吹風、跟你一起散步！',
        '耶耶耶！散步時間最開心，我們出發吧！'
      ]);
      setMood(nextMood, { randomMedia: true, preferVideo: true, speech: reply });
      spawnParticles(['🐾', '🌿', '⚡', '♥']);
      appendChat('mocha', reply);
    } else if (action === 'sleep') {
      state.affection += 1;
      const reply = pickRandom([
        '好喔～那摩卡就乖乖窩在你旁邊睡覺囉，晚安⋯⋯ZzZ',
        '把頭靠在墊子上，聞著你的味道慢慢睡著了～',
        '呼⋯⋯今天好放鬆，一起休息一下吧。'
      ]);
      setMood('sleepy', { randomMedia: true, speech: reply });
      spawnParticles(['💤', '🌙', '✨']);
      appendChat('mocha', reply);
    }
    renderStats();
    saveState();
  }

  function detectChatIntent(text) {
    const t = text.trim().toLowerCase();
    if (/肉乾|零食|吃|餓|點心|餅乾|罐頭|飯|肉|宵夜|snack|treat/.test(t)) {
      return {
        mood: 'snack',
        particles: ['🦴', '🍖', '✨'],
        treatsDelta: 1,
        replies: [
          '聽到關鍵字了！是零食對不對！？我馬上坐好等開飯！',
          '眼神亮晶晶看著你～只要有肉乾，摩卡什麼都聽你的！',
          '汪！我今天有很乖喔，可以多獎勵一塊點心嗎？'
        ]
      };
    }
    if (/散步|公園|出門|玩|丟球|跑|海邊|草地|walk|play/.test(t)) {
      return {
        mood: 'excited',
        particles: ['🐾', '⚡', '🌿'],
        replies: [
          '要去外面玩了嗎！？我準備好了，牽繩快拿出來！',
          '汪汪！跟你去哪裡我都超開心，我們出發探險吧！',
          '尾巴已經開始高速旋轉！快帶摩卡去吹吹風～'
        ]
      };
    }
    if (/睡|晚安|睏|累|休息|夢|good night|sleep/.test(t)) {
      return {
        mood: 'sleepy',
        particles: ['💤', '🌙', '✨'],
        replies: [
          '辛苦你了～快點休息吧，摩卡就窩在你旁邊陪你睡喔。',
          '晚安！希望你今晚做好夢，夢裡也有摩卡搖尾巴迎接你。',
          '呼呼～累了就靠著我發呆一下吧，不用急，我在這裡。'
        ]
      };
    }
    if (/對不起|抱歉|晚回|上班|出差|加班|兇|生氣|難過|委屈|sorry|sad/.test(t)) {
      return {
        mood: 'sad',
        particles: ['🥺', '♥'],
        replies: [
          '嗚⋯⋯雖然剛剛有點想你，但只要你回來抱抱我，我就完全不委屈了！',
          '沒關係啦～摩卡知道你很努力，快來摸摸我充電一下！',
          '耳朵垂一下下就好⋯⋯下一次早點回來陪我玩喔！'
        ]
      };
    }
    if (/愛你|想你|抱|摸|撒嬌|貼貼|乖|可愛|寶貝|摩卡|mocha|love/.test(t)) {
      return {
        mood: 'clingy',
        particles: ['♥', '🐾', '✨'],
        replies: [
          '摩卡也最最最愛你了！靠過來給你一個大大的柴犬擁抱～',
          '被你誇獎好開心！尾巴搖不停，臉頰貼貼你～',
          '嘿嘿，我一直都在想你喔！謝謝你總是這麼疼摩卡。'
        ]
      };
    }
    if (/開心|笑|棒|讚|帥|漂亮|好看|哈哈|happy/.test(t)) {
      return {
        mood: 'happy',
        particles: ['☀️', '♥', '✨'],
        replies: [
          '汪嘿嘿！看你開心我也跟著笑得好燦爛！',
          '被稱讚了！摩卡要擺出最帥氣的姿勢給你拍一百張！',
          '今天真是超級棒的一天～繼續保持好心情喔！'
        ]
      };
    }
    return {
      mood: Math.random() < 0.5 ? 'default' : 'happy',
      particles: ['🐾', '♥'],
      replies: [
        '歪頭認真聽你說話中⋯⋯汪！摩卡一直都在喔！',
        '雖然我只會汪汪叫，但我有把你說的每一句都記在心裡喔～',
        '耳朵轉向你！你多跟我說一點，我最喜歡聽你的聲音了。'
      ]
    };
  }

  function appendChat(sender, text) {
    state.chatHistory.push({ sender, text });
    if (state.chatHistory.length > 24) {
      state.chatHistory.shift();
    }
    renderChatLog();
  }

  function renderChatLog() {
    el.chatLog.innerHTML = '';
    for (const msg of state.chatHistory) {
      const div = document.createElement('div');
      div.className = `chat-msg chat-msg-${msg.sender}`;
      div.textContent = msg.text;
      el.chatLog.appendChild(div);
    }
    el.chatLog.scrollTop = el.chatLog.scrollHeight;
  }

  function sendChatMessage(rawText) {
    const text = rawText.trim();
    if (!text) return;
    appendChat('user', text);
    const intent = detectChatIntent(text);
    const reply = pickRandom(intent.replies);
    state.affection += 1;
    if (intent.treatsDelta) state.treats += intent.treatsDelta;
    renderStats();
    pulseStage();
    setMood(intent.mood, { randomMedia: true, preferVideo: true, speech: reply });
    spawnParticles(intent.particles);
    setTimeout(() => {
      appendChat('mocha', reply);
    }, 180);
  }

  // Gallery
  function renderGalleryFilters() {
    el.galleryFilters.innerHTML = '';
    const filters = [
      { key: 'all', label: `全部 (${allItems.length})` },
      ...MOODS.map((m) => ({
        key: m.key,
        label: `${m.emoji} ${m.label} (${(manifest[m.key] || []).length})`
      })),
      { key: 'favorites', label: `♥ 我的最愛 (${state.favorites.size})` }
    ];

    for (const f of filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill' + (state.galleryMood === f.key ? ' is-active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        state.galleryMood = f.key;
        renderGalleryFilters();
        renderGalleryGrid();
      });
      el.galleryFilters.appendChild(btn);
    }
  }

  function getFilteredGalleryItems() {
    return allItems.filter((item) => {
      if (state.galleryMood === 'favorites' && !state.favorites.has(item.name)) return false;
      if (state.galleryMood !== 'all' && state.galleryMood !== 'favorites' && item.mood !== state.galleryMood) {
        return false;
      }
      if (state.galleryType !== 'all' && item.type !== state.galleryType) return false;
      return true;
    });
  }

  function renderGalleryGrid() {
    const items = getFilteredGalleryItems();
    el.galleryGrid.innerHTML = '';
    el.galleryEmpty.classList.toggle('is-hidden', items.length > 0);

    items.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'gallery-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `開啟 ${item.moodLabel} ${item.type === 'video' ? '影片' : '照片'} ${item.orderInMood}`);

      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.file;
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.preload = 'metadata';
        card.appendChild(video);

        const badge = document.createElement('span');
        badge.className = 'gallery-video-badge';
        badge.textContent = '▶ 影片';
        card.appendChild(badge);

        card.addEventListener('mouseenter', () => video.play().catch(() => {}));
        card.addEventListener('mouseleave', () => video.pause());
      } else {
        const img = document.createElement('img');
        img.src = item.file;
        img.alt = `柴犬摩卡 ${item.moodLabel} 照片 ${item.orderInMood}`;
        img.loading = 'lazy';
        img.decoding = 'async';
        card.appendChild(img);
      }

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      const isFav = state.favorites.has(item.name);
      favBtn.className = 'gallery-fav-btn' + (isFav ? ' is-fav' : '');
      favBtn.textContent = isFav ? '♥' : '♡';
      favBtn.setAttribute('aria-label', isFav ? '取消最愛' : '加入最愛');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(item.name);
      });
      card.appendChild(favBtn);

      const overlay = document.createElement('div');
      overlay.className = 'gallery-card-overlay';
      overlay.innerHTML = `<span>${item.moodEmoji} ${item.moodLabel}</span><span>#${item.orderInMood}</span>`;
      card.appendChild(overlay);

      const openIt = () => openLightbox(items, idx);
      card.addEventListener('click', openIt);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openIt();
        }
      });

      el.galleryGrid.appendChild(card);
    });
  }

  function toggleFavorite(filename) {
    if (state.favorites.has(filename)) {
      state.favorites.delete(filename);
    } else {
      state.favorites.add(filename);
    }
    saveState();
    renderStage();
    renderGalleryFilters();
    if (state.view === 'gallery') renderGalleryGrid();
    if (!el.lightbox.classList.contains('is-hidden')) renderLightbox();
  }

  // Lightbox
  function openLightbox(list, index) {
    state.lightboxList = list;
    state.lightboxIndex = index;
    el.lightbox.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    renderLightbox();
  }

  function closeLightbox() {
    el.lightboxVideo.pause();
    el.lightbox.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function renderLightbox() {
    const list = state.lightboxList;
    if (!list.length) return;
    state.lightboxIndex = ((state.lightboxIndex % list.length) + list.length) % list.length;
    const item = list[state.lightboxIndex];
    const moodInfo = moodMap[item.mood] || moodMap[state.mood];

    el.lightboxMood.textContent = `${moodInfo.emoji} ${moodInfo.label}`;
    el.lightboxIndex.textContent = `${state.lightboxIndex + 1} / ${list.length}`;
    el.lightboxCaption.textContent = `${moodInfo.label}精選 · ${item.type === 'video' ? '動態短片' : '照片'} (${item.name})`;

    const isFav = state.favorites.has(item.name);
    el.btnLightboxFav.textContent = isFav ? '♥' : '♡';
    el.btnLightboxFav.classList.toggle('is-fav', isFav);

    if (item.type === 'video') {
      el.lightboxImg.classList.add('is-hidden');
      el.lightboxVideo.classList.remove('is-hidden');
      el.lightboxVideo.src = item.file;
      el.lightboxVideo.play().catch(() => {});
    } else {
      el.lightboxVideo.pause();
      el.lightboxVideo.classList.add('is-hidden');
      el.lightboxImg.classList.remove('is-hidden');
      el.lightboxImg.src = item.file;
      el.lightboxImg.alt = `柴犬摩卡 ${moodInfo.label}`;
    }
  }

  // Digital Photo Frame
  function getFramePool() {
    if (state.frameFavoritesOnly) {
      const favs = allItems.filter((i) => state.favorites.has(i.name));
      if (favs.length > 0) return favs;
    }
    return allItems;
  }

  function updateFrameClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    el.frameClock.textContent = `${hh}:${mm}`;
  }

  function showFrameItem(stepRandom = false) {
    const pool = getFramePool();
    if (!pool.length) return;
    if (stepRandom) {
      state.frameIndex = Math.floor(Math.random() * pool.length);
    } else {
      state.frameIndex = (state.frameIndex + 1) % pool.length;
    }
    const item = pool[state.frameIndex];
    const moodInfo = moodMap[item.mood];

    el.frameMoodTag.textContent = `${moodInfo.emoji} ${moodInfo.label}`;
    el.frameCaptionText.textContent = pickRandom(moodInfo.lines);

    if (item.type === 'video') {
      el.frameImg.classList.add('is-hidden');
      el.frameVideo.classList.remove('is-hidden');
      el.frameVideo.src = item.file;
      el.frameVideo.play().catch(() => {});
    } else {
      el.frameVideo.pause();
      el.frameVideo.classList.add('is-hidden');
      el.frameImg.classList.remove('is-hidden');
      el.frameImg.src = item.file;
    }
  }

  function startFrameTimer() {
    clearInterval(state.frameTimer);
    if (!state.framePaused) {
      state.frameTimer = setInterval(() => showFrameItem(true), 6000);
    }
  }

  function openFrameMode() {
    state.frameOpen = true;
    state.framePaused = false;
    el.btnFramePause.textContent = '暫停';
    el.frameOverlay.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    updateFrameClock();
    clearInterval(state.frameClockTimer);
    state.frameClockTimer = setInterval(updateFrameClock, 15000);
    showFrameItem(true);
    startFrameTimer();
  }

  function closeFrameMode() {
    state.frameOpen = false;
    clearInterval(state.frameTimer);
    clearInterval(state.frameClockTimer);
    el.frameVideo.pause();
    el.frameOverlay.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  // View switching
  function switchView(view) {
    state.view = view;
    el.companionView.classList.toggle('is-active', view === 'companion');
    el.galleryView.classList.toggle('is-active', view === 'gallery');
    el.navBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === view);
    });
    if (view === 'gallery') {
      renderGalleryFilters();
      renderGalleryGrid();
    }
  }

  // Event bindings
  function bindEvents() {
    el.navBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    $('brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      switchView('companion');
    });

    // Stage petting & navigation
    el.stage.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      state.affection += 1;
      renderStats();
      saveState();
      pulseStage();
      spawnParticles(['♥', '🐾', '✨'], e.clientX, e.clientY);
      setSpeech(
        pickRandom([
          '嘿嘿～被你摸得好舒服！',
          '汪！最喜歡你輕輕拍我的頭了～',
          '尾巴搖搖搖～再多陪我一下下嘛！',
          ...moodMap[state.mood].lines
        ])
      );
    });

    el.stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.stage.click();
      }
    });

    el.btnPrevMedia.addEventListener('click', () => {
      state.mediaIndex -= 1;
      renderStage();
    });

    el.btnNextMedia.addEventListener('click', () => {
      state.mediaIndex += 1;
      renderStage();
    });

    el.btnShuffleMedia.addEventListener('click', () => {
      const list = getCurrentMoodItems();
      if (list.length <= 1) return;
      let next = state.mediaIndex;
      while (next === state.mediaIndex) {
        next = Math.floor(Math.random() * list.length);
      }
      state.mediaIndex = next;
      renderStage();
      setSpeech(pickRandom(moodMap[state.mood].lines));
    });

    el.btnToggleMute.addEventListener('click', () => {
      state.muted = !state.muted;
      el.stageVideo.muted = state.muted;
      el.btnToggleMute.textContent = state.muted ? '🔇' : '🔊';
    });

    el.btnStageFav.addEventListener('click', () => {
      const item = getCurrentMoodItems()[state.mediaIndex];
      if (item) toggleFavorite(item.name);
    });

    el.btnStageExpand.addEventListener('click', () => {
      const list = getCurrentMoodItems().map((it, idx) => ({
        ...it,
        mood: state.mood,
        moodLabel: moodMap[state.mood].label,
        moodEmoji: moodMap[state.mood].emoji,
        orderInMood: idx + 1
      }));
      openLightbox(list, state.mediaIndex);
    });

    // Care actions
    el.careBtns.forEach((btn) => {
      btn.addEventListener('click', () => handleCareAction(btn.dataset.action));
    });

    // Chat
    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(el.chatInput.value);
      el.chatInput.value = '';
    });

    el.quickPrompts.forEach((chip) => {
      chip.addEventListener('click', () => sendChatMessage(chip.dataset.prompt));
    });

    el.btnClearChat.addEventListener('click', () => {
      state.chatHistory = [
        { sender: 'mocha', text: '對話清空囉～汪！想跟摩卡聊什麼都可以喔！' }
      ];
      renderChatLog();
    });

    // Gallery type filter
    el.galleryTypeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.galleryType = btn.dataset.mediaType;
        el.galleryTypeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        renderGalleryGrid();
      });
    });

    // Lightbox controls
    el.btnLightboxClose.addEventListener('click', closeLightbox);
    el.lightboxBackdrop.addEventListener('click', closeLightbox);
    el.btnLightboxPrev.addEventListener('click', () => {
      state.lightboxIndex -= 1;
      renderLightbox();
    });
    el.btnLightboxNext.addEventListener('click', () => {
      state.lightboxIndex += 1;
      renderLightbox();
    });
    el.btnLightboxFav.addEventListener('click', () => {
      const item = state.lightboxList[state.lightboxIndex];
      if (item) toggleFavorite(item.name);
    });

    // Frame mode
    el.btnOpenFrame.addEventListener('click', openFrameMode);
    el.btnFrameClose.addEventListener('click', closeFrameMode);
    el.btnFrameNext.addEventListener('click', () => {
      showFrameItem(true);
      startFrameTimer();
    });
    el.btnFramePause.addEventListener('click', () => {
      state.framePaused = !state.framePaused;
      el.btnFramePause.textContent = state.framePaused ? '繼續輪播' : '暫停';
      startFrameTimer();
    });
    el.btnFrameSource.addEventListener('click', () => {
      state.frameFavoritesOnly = !state.frameFavoritesOnly;
      el.btnFrameSource.textContent = state.frameFavoritesOnly ? '只看最愛' : '全部精選';
      showFrameItem(true);
      startFrameTimer();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (!el.lightbox.classList.contains('is-hidden')) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') {
          state.lightboxIndex -= 1;
          renderLightbox();
        }
        if (e.key === 'ArrowRight') {
          state.lightboxIndex += 1;
          renderLightbox();
        }
      } else if (state.frameOpen) {
        if (e.key === 'Escape') closeFrameMode();
        if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          showFrameItem(true);
          startFrameTimer();
        }
      }
    });
  }

  async function init() {
    loadPersistedState();
    try {
      const res = await fetch('assets/manifest.json', { cache: 'no-cache' });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          manifest = data;
        }
      }
    } catch (_) {
      // Fall back to embedded manifest seamlessly
    }

    buildAllItems();
    renderStats();
    renderMoodSelector();
    renderStage();
    setSpeech(pickRandom(moodMap[state.mood].lines));

    state.chatHistory = [
      { sender: 'mocha', text: '汪！歡迎回到摩卡的小窩～可以點我的照片摸摸頭，或選個心情看看我的精選片段喔！' }
    ];
    renderChatLog();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
