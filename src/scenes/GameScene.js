import Phaser from 'phaser'
import ItemColor from '../helpers/ItemColor'

export default class GameScene extends Phaser.Scene {
	constructor() {
		super('GameScene')
	}

	preload() {
		// Frame e arte da carta
		this.load.image('cardFrame', '/assets/Divination_card_frame.png')
		this.load.image('divination_card_separator', '/assets/Divination_card_separator.png')

		this.load.image(`Emperor's_Luck_card_art`, "/assets/Emperor's_Luck_card_art.png")
		this.load.image(`The_Apothecary_card_art`, "/assets/The_Apothecary_card_art.png")
		this.load.image(`House_of_Mirrors_card_art`, "/assets/House_of_Mirrors_card_art.png")

		this.load.image('slot', 'https://labs.phaser.io/assets/sprites/slot.png')
	}

	async loadFont() {
		await document.fonts.load('16px "Fontin"')
		console.log('Fontin carregada!')
	}

	async create() {
		const itemColorHelper = new ItemColor()
		await document.fonts.ready;
		this.loadFont().then(() => {

			const { width, height } = this.scale

			// 🎯 Título
			this.add.text(30, 20, '💰 Gamble Cards', {
				color: '#fff',
				fontSize: 28,
				fontStyle: 'normal',
				fontFamily: 'Fontin',
			})

			// 🎯 Área de gamble (centralizada horizontalmente)
			const slotSize = Math.min(width * 0.22, 500)
			this.slot = this.add
				.rectangle(width / 2, height / 3 - 40, slotSize, slotSize, 0x2a2a2a)
				.setStrokeStyle(4, 0xffff00)
			this.add
				.text(width / 2, height / 2 - slotSize / 2 - 10, 'DRAG CARD HERE', {
					color: '#ff0',
					fontSize: 14,
					fontStyle: 'normal',
					fontFamily: 'Fontin',
				})
				.setOrigin(0.5)

			// 🎯 Cartas (Container com frame + arte)
			this.cards = []
			this.selectedCard = null
			const dataCards = [
				{
					art: `Emperor's_Luck_card_art`,
					name: `Emperor's Luck`,
					reward: {
						description: '5x Currency',
						type: 'currency'
					},
					description: 'The house always wins.',
				},
				{
					art: `The_Apothecary_card_art`,
					name: `The Apothecary`,
					reward: {
						description: 'Mageblood',
						type: 'unique'
					},
					description: `"You seek the power of my strongest potions, but the price will be far higher than you can imagine."`,
				},
				{
					art: `House_of_Mirrors_card_art`,
					name: `House of Mirrors`,
					reward: {
						description: 'Mirror of Kalandra',
						type: 'currency'
					},
					description: `What do you see in the mirror?`,
				},
			]
			const cardCount = dataCards.length
			const spacing = Math.min(300, width / (cardCount + 1))
			const startX = width / 2 - ((cardCount - 1) * spacing) / 2

			for (let i = 0; i < cardCount; i++) {
				const x = startX + i * spacing
				const y = height - 240

				// Container para frame + art
				const cardContainer = this.add.container(x, y)

				const frame = this.add.image(0, 0, 'cardFrame').setScale(0.6)
				const card_separation = this.add.image(0, 80, 'divination_card_separator').setScale(0.6)
				const art = this.add.image(0, -85, dataCards[i].art).setScale(0.6)
				const qtd = this.add.text(-90, -10, '1', {
					color: '#fff',
					fontSize: 15,
					fontStyle: 'normal',
					fontFamily: 'Fontin',
				})

				const nameCard = this.add.text(0, -180, dataCards[i].name, {
					color: '#030301',
					fontSize: 15,
					fontStyle: 'normal',
					fontFamily: 'Fontin',
				})

				
				const colorReward = itemColorHelper.get(dataCards[i].reward.type)
				
				const rewardCard = this.add.text(0, 40, dataCards[i].reward.description, {
					color: colorReward,
					fontSize: 12,
					fontStyle: 'normal',
					fontFamily: 'Fontin',
				})

				const descriptionCard = this.add.text(0, 120, dataCards[i].description, {
					color: '#af6025',
					fontSize: 12,
					fontStyle: 'normal',
					fontFamily: 'Fontin',
					wordWrap: { width: 220 }, // limita a largura em pixels
					align: 'center'

				})

				nameCard.setOrigin(0.5, 0.5); // centraliza origem
				rewardCard.setOrigin(0.5, 0.5); // centraliza origem
				descriptionCard.setOrigin(0.5, 0.5); // centraliza origem

				cardContainer.add([art, frame, card_separation, qtd, nameCard, rewardCard, descriptionCard])

				// Define tamanho do container para drag & drop
				cardContainer.setSize(frame.width * 0.6, frame.height * 0.6)
				cardContainer.setInteractive()
				this.input.setDraggable(cardContainer)

				this.cards.push(cardContainer)
			}

			// 🎯 Drag & Drop
			this.input.on('drag', (pointer, gameObject, x, y) => {
				gameObject.x = x
				gameObject.y = y
			})

			this.input.on('dragend', (pointer, gameObject) => {
				if (
					Phaser.Geom.Rectangle.Contains(
						this.slot.getBounds(),
						gameObject.x,
						gameObject.y
					)
				) {
					this.selectCardForGamble(gameObject)
				} else {
					this.resetCardPosition(gameObject)
				}
			})

			// 🎯 Botão GAMBLE
			this.createGambleButton(width / 2, height / 2 + slotSize / 2 - 180)

			// 🎯 Responsividade dinâmica
			this.scale.on('resize', this.handleResize, this)
		})
	}

	createGambleButton(x, y) {
		const buttonWidth = 420
		const buttonHeight = 50

		const btn = this.add.rectangle(x, y, buttonWidth, buttonHeight, 0xffc107, 1)
		btn.setInteractive({ useHandCursor: true })

		const label = this.add
			.text(x, y, 'GAMBLE', {
				color: '#000',
				fontSize: 22,
				fontStyle: 'bold',
				fontStyle: 'normal',
				fontFamily: 'Fontin',
			})
			.setOrigin(0.5)

		btn.on('pointerover', () => btn.setFillStyle(0xffd54f))
		btn.on('pointerout', () => btn.setFillStyle(0xffc107))
		btn.on('pointerdown', () => this.handleGambleClick())

		this.button = { btn, label }
	}

	handleResize(gameSize) {
		const { width, height } = gameSize
		const slotSize = Math.min(width * 0.22, 500)
		this.slot.setPosition(width / 2, height / 3 - 40)
		this.slot.setSize(slotSize, slotSize)

		this.button.btn.setPosition(width / 2, height / 2 + slotSize / 2 - 180)
		this.button.label.setPosition(width / 2, height / 2 + slotSize / 2 - 180)

		const spacing = Math.min(300, width / (this.cards.length + 1))
		const startX = width / 2 - ((this.cards.length - 1) * spacing) / 2
		this.cards.forEach((card, i) => {
			card.setPosition(startX + i * spacing, height - 240)
		})
	}

	selectCardForGamble(card) {
		this.selectedCard = card
		this.tweens.add({
			targets: card,
			scale: 0.9,
			duration: 200,
			yoyo: true,
		})
	}

	handleGambleClick() {
		if (!this.selectedCard) {
			this.showMessage('Coloque uma carta na área de gamble!', '#ff5555')
			return
		}

		const result = Math.random()
		let multiplier = 0
		if (result < 0.2) multiplier = 0
		else if (result < 0.8) multiplier = 1
		else multiplier = 2

		const color =
			multiplier === 0 ? '#ff3333' : multiplier === 1 ? '#ffff00' : '#00ff88'

		const { width, height } = this.scale
		const text = this.add
			.text(width / 2, height / 2 + 120, `Resultado: x${multiplier}`, {
				color,
				fontSize: 30,
				fontStyle: 'bold',
			})
			.setOrigin(0.5)
		text.setAlpha(0)

		this.tweens.add({
			targets: text,
			alpha: 1,
			duration: 400,
			yoyo: true,
			hold: 800,
			ease: 'Power2',
			onComplete: () => text.destroy(),
		})

		this.tweens.add({
			targets: this.slot,
			alpha: { from: 1, to: 0.5 },
			duration: 100,
			yoyo: true,
			repeat: 2,
		})

		this.time.delayedCall(1000, () => {
			this.resetCardPosition(this.selectedCard)
			this.selectedCard = null
		})
	}

	showMessage(msg, color = '#fff') {
		const { width, height } = this.scale
		const text = this.add
			.text(width / 2, height - 40, msg, { color, fontSize: 18 })
			.setOrigin(0.5)
		this.tweens.add({
			targets: text,
			alpha: { from: 1, to: 0 },
			duration: 1500,
			onComplete: () => text.destroy(),
		})
	}

	resetCardPosition(card) {
		const { width, height } = this.scale
		const index = this.cards.indexOf(card)
		const spacing = Math.min(300, width / (this.cards.length + 1))
		const startX = width / 2 - ((this.cards.length - 1) * spacing) / 2

		this.tweens.add({
			targets: card,
			x: startX + index * spacing,
			y: height - 240,
			duration: 200,
			ease: 'Back.easeOut',
		})
	}
}
