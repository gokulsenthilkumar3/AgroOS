import { PlatformRole, PrismaClient, Role, UnitCategory } from "@prisma/client";
const db = new PrismaClient();
const organisationId = "org-hydrogrow";
const people = [
  { id:"demo-platform-admin", clerkId:"demo_platform_admin", email:"meera@agroos.demo", name:"Meera Krishnan", role:Role.VIEWER, platformRole:PlatformRole.PLATFORM_ADMIN },
  { id:"demo-support-agent", clerkId:"demo_support_agent", email:"arjun@agroos.demo", name:"Arjun Rao", role:Role.VIEWER, platformRole:PlatformRole.SUPPORT_AGENT },
  { id:"demo-owner", clerkId:"demo_owner", email:"anika@hydrogrow.demo", name:"Anika Sharma", role:Role.OWNER },
  { id:"demo-manager", clerkId:"demo_manager", email:"vikram@hydrogrow.demo", name:"Vikram Singh", role:Role.MANAGER },
  { id:"demo-specialist", clerkId:"demo_specialist", email:"priya@hydrogrow.demo", name:"Dr Priya Menon", role:Role.SPECIALIST },
  { id:"demo-operator", clerkId:"demo_operator", email:"karthik@hydrogrow.demo", name:"Karthik Kumar", role:Role.OPERATOR },
  { id:"demo-accountant", clerkId:"demo_accountant", email:"nisha@hydrogrow.demo", name:"Nisha Patel", role:Role.ACCOUNTANT },
  { id:"demo-customer", clerkId:"demo_customer", email:"riya@agroos.demo", name:"Riya Kapoor", role:Role.CUSTOMER },
  { id:"demo-viewer", clerkId:"demo_viewer", email:"aman@hydrogrow.demo", name:"Aman Verma", role:Role.VIEWER },
] as const;
async function main() {
  const organisation = await db.organisation.upsert({ where:{slug:"green-valley"}, update:{name:"Green Valley Collective",status:"active"}, create:{id:organisationId,name:"Green Valley Collective",slug:"green-valley"} });
  for (const person of people) {
    const account = await db.user.upsert({
      where:{email:person.email},
      update:{name:person.name,platformRole:"platformRole" in person?person.platformRole:null},
      create:{id:person.id,clerkId:person.clerkId,email:person.email,name:person.name,platformRole:"platformRole" in person?person.platformRole:undefined},
    });
    await db.membership.upsert({
      where:{userId_organisationId:{userId:account.id,organisationId:organisation.id}},
      update:{role:person.role,status:"ACTIVE"},
      create:{userId:account.id,organisationId:organisation.id,role:person.role},
    });
  }
  const farm = await db.farm.upsert({where:{id:"farm-sahyadri"},update:{name:"Sahyadri Integrated Farm",status:"active"},create:{id:"farm-sahyadri",organisationId:organisation.id,name:"Sahyadri Integrated Farm",type:"Mixed farm",location:"Pune, Maharashtra",areaValue:12,areaUnit:"acre"}});
  const templates = [
    {id:"unit-dairy",name:"Dairy herd",category:UnitCategory.DAIRY,key:"cattle"},
    {id:"unit-poultry",name:"Free-range poultry",category:UnitCategory.POULTRY,key:"poultry"},
    {id:"unit-coconut",name:"Coconut grove",category:UnitCategory.CROP,key:"horticulture"},
    {id:"unit-greenhouse",name:"Greenhouse A",category:UnitCategory.GREENHOUSE,key:"protected"},
    {id:"unit-apiary",name:"Honey apiary",category:UnitCategory.APICULTURE,key:"apiary"},
    {id:"unit-aquaculture",name:"Fish pond 1",category:UnitCategory.AQUACULTURE,key:"aquaculture"},
  ];
  for (const item of templates) await db.productionUnit.upsert({where:{id:item.id},update:{name:item.name,category:item.category,templateKey:item.key},create:{id:item.id,farmId:farm.id,name:item.name,category:item.category,templateKey:item.key,attributes:{seeded:true,source:"AgroOS demo fixture"}}});
  const products=[
    {id:"product-milk",name:"A2 farm milk",category:"Milk & dairy",price:78,stock:240,unit:"L"},
    {id:"product-honey",name:"Raw forest honey",category:"Honey",price:420,stock:32,unit:"500g"},
    {id:"product-eggs",name:"Free-range eggs",category:"Eggs",price:210,stock:1248,unit:"dozen"},
    {id:"product-greens",name:"Hydroponic greens",category:"Greens",price:90,stock:84,unit:"250g"},
  ];
  for(const product of products) await db.product.upsert({where:{id:product.id},update:product,create:{...product,organisationId:organisation.id}});
  console.log("AgroOS deterministic fixtures seeded for every principal role.");
}
main().finally(()=>db.$disconnect());
