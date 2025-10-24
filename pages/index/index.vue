<template>
	<view class="panel">
		<view class="header"></view>

		<view class="body">
			<view class="main">
				<!-- 左侧信息区 -->
				<view class="left" v-show="usetype==='card'">
					<view class="info-line">
						<text class="info-title">会员信息</text>
					</view>

					<!-- 第一行 -->
					<view class="info-line">
						<view class="key">姓名：</view>
						<view class="value-static">{{ userName }}</view>
						<view class="key">代币：</view>
						<view class="value-static">{{ coin }}</view>
					</view>

					<!-- 第二行 -->
					<view class="info-line">
						<view class="key">硬币：</view>
						<view class="value-static">{{ metal }}</view>
						<view class="key">彩票：</view>
						<view class="value-static">{{ ticket }}</view>
					</view>

					<!-- 设备下拉 -->
					<view class="info-line" @click.stop>
						<view class="key">设备：</view>
						<view class="select-box" @click="showDrop=!showDrop">
							{{ sheBei[sheBeiIndex] }}
						</view>
						<view class="drop-list" v-if="showDrop">
							<view v-for="(s,i) in sheBei" :key="i" class="drop-item"
								@click="sheBeiIndex=i;showDrop=false">{{ s }}</view>
						</view>
					</view>

					<!-- 投币数 -->
					<view class="info-line">
						<view class="key">投币数：</view>
						<view class="willInputIconNum">{{ willInputIcon }}</view>
						<button class="start-input-coin-but">开始</button>
					</view>

					<!-- 已投币 -->
					<view class="info-line">
						<view class="key">已投币：</view>
						<view class="value-static">{{ alreadyInputIcon }}</view>
					</view>

					<!-- 快捷按钮 -->
					<view class="info-line">
						<button class="input-coin-but">10</button>
						<button class="input-coin-but">50</button>
						<button class="input-coin-but">100</button>
					</view>
				</view>



				<view class="left" v-show="usetype==='icon'">

					<!-- 设备下拉 -->
					<view class="info-line" @click.stop>
						<view class="key">设备：</view>
						<view class="select-box" @click="showDrop=!showDrop">
							{{ sheBei[sheBeiIndex] }}
						</view>
						<view class="drop-list" v-if="showDrop">
							<view v-for="(s,i) in sheBei" :key="i" class="drop-item"
								@click="sheBeiIndex=i;showDrop=false">{{ s }}</view>
						</view>
					</view>

					<!-- 投币数 -->
					<view class="info-line">
						<view class="key">投币数：</view>
						<view class="willInputIconNum">{{ willInputIcon }}</view>
						<button class="start-input-coin-but" @click="startUseIcon">开始</button>
					</view>

					<!-- 已投币 -->
					<view class="info-line">
						<view class="key">已投币：</view>
						<view class="value-static">{{ alreadyInputIcon }}</view>
					</view>
				</view>
				<view class="right">
					<button v-for="i in 10" :key="i" class="my-btn" :class="{active: selectedPs.includes(i)}"
						@click="toggleP(i)">P{{ i }}</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				//接入数据
				//玩家信息
				userName: '1号玩家',
				coin: 7349,
				metal: 1500,
				ticket: 8429,
				// 字节设备号（这里写死，真实场景可换成 this.deviceId）
				devId: new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x01]),
				//投币

				sheBei: ['疯狂魔鬼城', '摇钱树', '游戏3', '游戏4'],

				//投币方式
				usetype: 'icon', // card 刷卡,icon 投币

				//变量
				willInputIcon: 0, //要投出去的币的数量
				alreadyInputIcon: 0, //已投币

				sheBeiIndex: 0,
				showDrop: false, // 下拉列表开关
				selectedPs: [], // 选中的口 例:[1,3,7]

				counting: false, // 是否正在数币
				tmpCount: 0, // 倒计时剩余币数
			};
		},
		mounted() {
			// 点任意地方收起下拉
			uni.$on('click', () => (this.showDrop = false));
		},
		beforeDestroy() {
			uni.$off('click');
		},
		methods: {
			toggleP(i) {
				const idx = this.selectedPs.indexOf(i);
				if (idx > -1) this.selectedPs.splice(idx, 1); // 取消
				else this.selectedPs.push(i); // 选中
				this.selectedPs.sort((a, b) => a - b); // 按口序号升序
				// console.log('当前选中:', this.selectedPs); // 调试用
			},
			startUseIcon() {
				if (this.selectedPs.length === 0) {
					uni.showToast({
						title: '请先选择上币口！',
						icon: 'none'
					});
					return;
				}
				if (this.counting) return; // 防止重复点击
				this.startCountDown();
			},
			/* 数币 */
			startCountDown() {
				// await 等待数完币的数量
				this.willInputIcon = Math.floor(Math.random() * 900) + 100; // 100-999 随机
				this.alreadyInputIcon = 0
				this.Distribute() // 3 秒后分币
			},

			/* 分币 */
			Distribute() {
				let timer1 = setInterval(() => {
					let total = this.willInputIcon;
					let sel = this.selectedPs;
					let avg = Math.floor(total / sel.length);
					let left = total % sel.length;
					let result = {};
					sel.forEach((p, idx) => result[p] = avg + (left > idx ? 1 : 0));


					// 拼 10 通道数组（P1~P10）
					const pArr = Array.from({
						length: 10
					}, (_, i) => result[i + 1] || 0)


					// 调用封装函数
					const frame = this.buildCoinDownFrame(total, pArr)
					// 打印/发送
					const hex = Array.from(frame, b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')
					console.log('下发投币报文：', hex)
					// 本地状态复位
					this.alreadyInputIcon = this.willInputIcon;
					this.willInputIcon = 0;
					this.selectedPs = []
					clearInterval(timer1)
				}, 50)
			},
			// --------- 单独封装：组装 10.5.1 投币下行报文 ---------
			buildCoinDownFrame(total, pArr) {
				// 4 字节流水号（时间戳后 32 位）
				const seq = Date.now() % 0x100000000

				if (pArr.length !== 10) throw new Error('pArr 长度必须是 10')

				// 28 字节数据区： 4 字节 seq + 4 字节 total + 20 字节 P1~P10
				const data = new Uint8Array(28)
				let o = 0

				/* 1. 4 字节流水号 大端 */
				data[o++] = (seq >>> 24) & 0xFF
				data[o++] = (seq >>> 16) & 0xFF
				data[o++] = (seq >>> 8) & 0xFF
				data[o++] = seq & 0xFF

				/* 2. 4 字节总币数 大端 */
				data[o++] = (total >>> 24) & 0xFF
				data[o++] = (total >>> 16) & 0xFF
				data[o++] = (total >>> 8) & 0xFF
				data[o++] = total & 0xFF

				/* 3. 10 个通道，每通道 2 字节，大端 */
				pArr.forEach(n => {
					data[o++] = (n >>> 8) & 0xFF
					data[o++] = n & 0xFF
				})

				// 整帧
				const frame = new Uint8Array(1 + 1 + 6 + 1 + 2 + 28 + 1)
				let i = 0
				frame[i++] = 0xFA
				frame[i++] = 0x23
				this.devId.forEach(b => frame[i++] = b)
				frame[i++] = 0x31
				frame[i++] = 0x00 // 数据长度高
				frame[i++] = 0x1C // 数据长度低（28）
				data.forEach(b => frame[i++] = b)
				frame[i++] = 0xFF

				return frame
			}
		}
	};
</script>

<style scoped>
	/* ===== 布局框架 ===== */
	.panel {
		width: 100vw;
		height: 100vh
	}

	.header {
		width: 100vw;
		height: 10vh;
		background: #196AB3
	}

	.body {
		width: 100vw;
		height: 90vh;
		background: #01BAF0
	}

	.main {
		width: 90vw;
		height: 80vh;
		background: #29C0DB;
		position: absolute;
		top: 15vh;
		right: 5vw;
		border-radius: 3vw;
		border: .8vw solid #A1D4E4
	}

	/* ===== 右侧 P 按钮 ===== */
	.right {
		width: 40vw;
		position: absolute;
		right: 2vw;
		top: 3vh;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-content: flex-start;
		gap: 4vh 2vw;
		padding: 20rpx;
		box-sizing: border-box
	}

	.my-btn {
		width: 15vw;
		height: 10vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE
	}

	.my-btn.active {
		background: #ff9800;
		color: #fff;
	}

	/* ===== 左侧信息区 ===== */
	.left {
		width: 45vw;
		height: 75vh;
		box-sizing: border-box;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch
	}

	.info-title {
		font-size: 3vw;
		color: #000
	}

	.info-line {
		width: 100%;
		height: 13%;
		display: flex;
		align-items: center;
		position: relative
	}

	.key {
		width: 19%;
		font-size: 2vw
	}

	.value-static {
		width: 35%;
		font-size: 2vw
	}

	/* ===== 投币/按钮 ===== */
	.input-coin-but {
		width: 13vw;
		height: 8vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #C00000;
		color: #fff
	}

	.start-input-coin-but {
		width: 10vw;
		height: 6vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #C00000;
		color: #fff
	}

	.willInputIconNum {
		width: 23vw;
		height: 6vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE
	}

	/* ===== 下拉选择 ===== */
	.select-box {
		width: 35vw;
		height: 6vh;
		font-size: 2.5vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE;
		position: relative
	}

	.drop-list {
		position: absolute;
		top: 80%;
		left: 8vw;
		width: 79%;
		max-height: 30vh;
		overflow-y: auto;
		background: #DAECEE;
		border: 1px solid #ccc;
		border-radius: 1vw;
		z-index: 999
	}

	.drop-item {
		padding: 2vh 2vw;
		font-size: 2.3vw;
		border-bottom: 1px solid #eee
	}

	.drop-item:last-child {
		border: none
	}
</style>