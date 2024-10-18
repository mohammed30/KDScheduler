using Abp.EntityHistory;
using KDScheduler.Authorization.Users;
using System.Collections.Generic;

namespace KDScheduler.EntityChanges
{
    public class EntityChangePropertyAndUser
    {
        public EntityChange EntityChange { get; set; }
        public List<EntityPropertyChange> PropertyChanges { get; set; }
        public User User { get; set; }
    }
}
