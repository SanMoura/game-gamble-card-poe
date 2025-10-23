export default class ItemColor {
	get(type){
		console.log('get item color for type:', type);
		let color = '';
		switch (type) {
			case 'unique': color = '#af6025';
				break;
			case 'currency': color = '#978a6fff';
				break;
			default:
				break;
		}

		return color || `#af6025`;
	}
}