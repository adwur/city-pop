import {people, genres, peopleEdges} from './people';
import {records, recordEdges} from './records';
export const nodes = [...people,...records,...genres];
export const edges = [...peopleEdges,...recordEdges];
