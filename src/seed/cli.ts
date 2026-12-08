// npm run seed : remplit une base vide (développement).
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { seed } from './run'

getPayload({ config })
  .then(seed)
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
