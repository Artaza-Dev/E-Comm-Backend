import multer from 'multer';
import {storage} from './cloudnary-config.js';

const uploads = multer({storage: storage})


export default uploads;