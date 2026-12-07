import weatherHandler from './_weather.js'

export default function handler(req, res) { return weatherHandler(req, res, 'forecast') }
