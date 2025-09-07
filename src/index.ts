import * as Tone from 'tone';

// 定义和弦参数类型
export interface ChordOptions {
  fingers: (number | string)[][];
}

// 定义吉他弦的基础音高（标准调弦）
const GUITAR_STRINGS = [
  329.63, // 1弦 - E4
  246.94, // 2弦 - B3
  196.00, // 3弦 - G3
  146.83, // 4弦 - D3
  110.00, // 5弦 - A2
  82.41   // 6弦 - E2
];

export class GuitarSound {
  private container: HTMLElement;
  private options: ChordOptions | null = null;
  private playButton: HTMLButtonElement;
  private synths: Tone.Synth[]; // 使用any类型以避免构造函数类型问题
  private isToneStarted: boolean = false;

  constructor(selector: string) {
    const element = document.querySelector(selector);
    if (!element || !(element instanceof HTMLElement)) {
      throw new Error(`Element with selector "${selector}" not found or is not an HTMLElement`);
    }
    this.container = element;

    // 创建播放按钮
    this.playButton = document.createElement('button');
    this.playButton.textContent = '播放和弦';
    this.playButton.style.padding = '10px 20px';
    this.playButton.style.fontSize = '16px';
    this.playButton.style.cursor = 'pointer';
    this.playButton.style.backgroundColor = '#4CAF50';
    this.playButton.style.color = 'white';
    this.playButton.style.border = 'none';
    this.playButton.style.borderRadius = '4px';
    this.playButton.style.outline = 'none';
    this.playButton.addEventListener('click', () => this.playChord());
    this.synths = [];
    // 使用Tone.js的Synth替代PolySynth，因为PolySynth构造函数在某些版本中可能有问题
    // 我们将使用多个Synth实例来模拟PolySynth的效果
  }

  // 设置和弦参数
  chord(options: ChordOptions): GuitarSound {
    this.options = options;
    return this;
  }

  // 创建组件
  create(): void {
    this.container.appendChild(this.playButton);

    // 自动播放
    setTimeout(() => {
      this.playChord();
    }, 1000);
  }
  private initSynths(): void {
    if (this.synths.length > 0) {
      return;
    }

    for (let i = 1; i <= 6; i++) {
      const synth = new Tone.Synth(
        {
          oscillator: {
            type: 'sine'
          },
          envelope: {
            attack: 0.01,
            decay: 0.3,
            sustain: 0.2,
            release: 1.5
          }
        }
      ).toDestination();
      this.synths.push(synth);
    }
  }
  // 播放和弦
  private async playChord(): Promise<void> {
    if (!this.isToneStarted) {
      await Tone.start();
      this.isToneStarted = true;
    }

    if (!this.options) {
      console.error('No chord options provided');
      return;
    }

    try {
      this.initSynths();
      // 锁定UI，防止重复点击
      this.playButton.disabled = true;
      this.playButton.textContent = '播放中...';

      // 获取需要发声的弦
      const activeStrings = this.options.fingers
        .filter(([_, fret]) => fret !== 'x')
        .map(([string, fret]) => ({ string: Number(string) - 1, fret: Number(fret) }));

      activeStrings.sort((a, b) => b.string - a.string);
      // 计算每个弦的音高
      const getFrequency = (stringIndex: number, fret: number): number => {
        return GUITAR_STRINGS[stringIndex] * Math.pow(2, fret / 12);
      };

      // 播放分解和弦
      for (const string of activeStrings) {
        const freq = getFrequency(string.string, string.fret);
        const synth = this.synths[string.string];
        synth.triggerAttackRelease(freq, '8n');
        await new Promise(resolve => setTimeout(resolve, 200)); // 分解和弦之间的时间间隔为0.2秒
      }

      // 播放完整和弦
      const chordFreqs = activeStrings.map(string =>
        getFrequency(string.string, string.fret)
      );
      for (const string of activeStrings) {
        const freq = getFrequency(string.string, string.fret);
        const synth = this.synths[string.string];
        synth.triggerAttackRelease(freq, '2n');
      }
      // 等待声音播放完成（不超过5秒）
      await new Promise(resolve => setTimeout(resolve, Math.min(5000, chordFreqs.length * 200 + 2000)));

      // 恢复UI
      this.playButton.disabled = false;
      this.playButton.textContent = '再次播放';

    } catch (error) {
      console.error('Error playing chord:', error);
      this.playButton.disabled = false;
      this.playButton.textContent = '播放和弦';
    }
  }
}

// 导出到全局命名空间
declare global {
  interface Window {
    chordSound: { GuitarSound: typeof GuitarSound };
  }
}

// 如果在浏览器环境中，将GuitarSound挂载到window对象
if (typeof window !== 'undefined') {
  if (!window.chordSound) {
    window.chordSound = {} as any;
  }
  window.chordSound.GuitarSound = GuitarSound;
}

// 导出模块
export default {
  GuitarSound
};