import {fail,HttpError,safeEqual} from '@/lib/server/store';
import {runFollowups} from '@/lib/server/channels';
// Invoke from a trusted external scheduler with a bearer secret (not a browser timer).
export async function POST(req:Request){try{const secret=process.env.CRON_SECRET;if(!secret||!safeEqual(req.headers.get('authorization')??'',`Bearer ${secret}`))throw new HttpError(403,'Forbidden.');const ids=(process.env.RELAY_SCHEDULED_TENANTS??'').split(',').map(x=>x.trim()).filter(Boolean);const results=[];for(const id of ids)results.push({tenant:id,actions:await runFollowups(id)});return Response.json({results})}catch(e){return fail(e)}}
export const GET=POST;
