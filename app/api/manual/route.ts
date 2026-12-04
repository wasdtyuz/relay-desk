import {owner,body,fail,HttpError} from '@/lib/server/store';
import {manual} from '@/lib/server/channels';
export async function POST(req:Request){try{const u=await owner(req),b=await body(req);if(typeof b.message!=='string'||!b.message.trim()||b.message.length>2000)throw new HttpError(400,'Invalid message.');await manual(u.id,b.conversationId,b.message.trim());return Response.json({ok:true})}catch(e){return fail(e)}}
